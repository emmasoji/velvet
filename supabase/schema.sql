-- ============================================================
-- Velvet Ride – Supabase Schema + RLS
-- Run this in the Supabase SQL Editor
-- ============================================================

-- Enable required extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ============================================================
-- PROFILES (extends auth.users)
-- ============================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'role', 'customer')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- CATEGORIES
-- ============================================================
create table if not exists public.categories (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  name text not null,
  description text,
  image_url text,
  sort_order int default 0,
  is_active boolean default true,
  created_at timestamptz not null default now()
);

-- ============================================================
-- PRODUCTS
-- ============================================================
create table if not exists public.products (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text unique not null,
  description text,
  category_id uuid references public.categories(id) on delete set null,
  price numeric(10,2) not null check (price >= 0),
  original_price numeric(10,2),
  stock int not null default 0 check (stock >= 0),
  badge text, -- 'new' | 'bestseller' | 'exclusive' | null
  rating numeric(2,1) default 0,
  reviews_count int default 0,
  tags text[] default '{}',
  images text[] default '{}',
  is_active boolean default true,
  is_featured boolean default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products(category_id);
create index if not exists products_active_idx on public.products(is_active);
create index if not exists products_featured_idx on public.products(is_featured);

-- ============================================================
-- ORDERS
-- ============================================================
create table if not exists public.orders (
  id uuid primary key default uuid_generate_v4(),
  order_number text unique not null,           -- e.g. VR-48291
  user_id uuid references auth.users(id) on delete set null,
  email text not null,
  full_name text,
  phone text,
  shipping_address jsonb,                      -- {line1, line2, city, state, country, postal}
  status text not null default 'pending'
    check (status in ('pending','paid','processing','shipped','delivered','cancelled','refunded')),
  payment_provider text default 'flutterwave',
  payment_ref text,                            -- Flutterwave transaction reference
  payment_status text default 'pending',
  subtotal numeric(10,2) not null,
  shipping_fee numeric(10,2) default 0,
  total numeric(10,2) not null,
  notes text,
  tracking_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_user_idx on public.orders(user_id);
create index if not exists orders_number_idx on public.orders(order_number);
create index if not exists orders_payment_ref_idx on public.orders(payment_ref);

-- ============================================================
-- ORDER ITEMS
-- ============================================================
create table if not exists public.order_items (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,                  -- snapshot
  unit_price numeric(10,2) not null,
  quantity int not null check (quantity > 0),
  line_total numeric(10,2) not null
);

create index if not exists order_items_order_idx on public.order_items(order_id);

-- ============================================================
-- HELPER: is_admin()
-- ============================================================
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ============================================================
-- RLS ENABLE
-- ============================================================
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- ============================================================
-- RLS POLICIES – PROFILES
-- ============================================================
-- Users can read their own profile
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

-- Users can update their own profile (but not role)
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));

-- Admins can view all profiles
create policy "Admins can view all profiles"
  on public.profiles for select
  using (public.is_admin());

-- Admins can update any profile (including role)
create policy "Admins can update any profile"
  on public.profiles for update
  using (public.is_admin());

-- ============================================================
-- RLS POLICIES – CATEGORIES
-- ============================================================
-- Anyone can read active categories
create policy "Public can view active categories"
  on public.categories for select
  using (is_active = true);

-- Admins full access
create policy "Admins manage categories"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================
-- RLS POLICIES – PRODUCTS
-- ============================================================
-- Anyone can read active products
create policy "Public can view active products"
  on public.products for select
  using (is_active = true);

-- Admins full access
create policy "Admins manage products"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================
-- RLS POLICIES – ORDERS
-- ============================================================
-- Customers can view their own orders
create policy "Users can view own orders"
  on public.orders for select
  using (auth.uid() = user_id);

-- Customers can create orders (for themselves or guest via service role)
create policy "Users can create own orders"
  on public.orders for insert
  with check (auth.uid() = user_id or auth.uid() is null);

-- Admins can view/update all orders
create policy "Admins manage orders"
  on public.orders for all
  using (public.is_admin())
  with check (public.is_admin());

-- Allow public tracking by order_number + email (via RPC preferred)
-- Direct select limited; use the track_order function below.

-- ============================================================
-- RLS POLICIES – ORDER ITEMS
-- ============================================================
create policy "Users can view own order items"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = auth.uid()
    )
  );

create policy "Admins manage order items"
  on public.order_items for all
  using (public.is_admin())
  with check (public.is_admin());

-- Insert order items when creating order (owner or admin)
create policy "Users can insert own order items"
  on public.order_items for insert
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
    )
  );

-- ============================================================
-- PUBLIC TRACK ORDER (no auth required)
-- ============================================================
create or replace function public.track_order(p_order_number text, p_email text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  result json;
begin
  select json_build_object(
    'order_number', o.order_number,
    'status', o.status,
    'payment_status', o.payment_status,
    'total', o.total,
    'tracking_code', o.tracking_code,
    'created_at', o.created_at,
    'updated_at', o.updated_at,
    'items', (
      select coalesce(json_agg(json_build_object(
        'product_name', oi.product_name,
        'quantity', oi.quantity,
        'unit_price', oi.unit_price,
        'line_total', oi.line_total
      )), '[]'::json)
      from public.order_items oi where oi.order_id = o.id
    )
  )
  into result
  from public.orders o
  where o.order_number = p_order_number
    and lower(o.email) = lower(p_email);

  if result is null then
    raise exception 'Order not found';
  end if;

  return result;
end;
$$;

-- Grant execute to anon + authenticated
grant execute on function public.track_order(text, text) to anon, authenticated;

-- ============================================================
-- SEED DATA (optional demo)
-- ============================================================
insert into public.categories (slug, name, description, sort_order) values
  ('vibrators', 'Vibrators', 'From bullets to dual-motors', 1),
  ('couples', 'For Couples', 'Shared pleasure toys', 2),
  ('wands', 'Wands & Massagers', 'Powerful full-body tools', 3),
  ('accessories', 'Accessories & Lube', 'Everything you need', 4)
on conflict (slug) do nothing;

-- Note: After creating your first admin user via Auth,
-- promote them with:
--   update public.profiles set role = 'admin' where email = 'you@example.com';
