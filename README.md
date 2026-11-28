# Velvet Ride – Sex Toy E-Commerce

Modern adult lifestyle storefront inspired by premium e-commerce design (TinyNest-style layout) with colors from the biker-girl reference (white, deep navy/blue, orange accents).

## Features

- **Storefront**: Home, Shop (filters), Product detail, Cart drawer
- **Auth**: Login / Register (demo localStorage; ready for Supabase Auth)
- **Checkout**: Flutterwave payment integration
- **Track Order**: Modal (order number + email)
- **Admin CMS**: Dashboard, Products CRUD, Orders status (admin-only)
- **Supabase**: Full SQL schema + RLS policies
- **Backend**: FastAPI product/order API (optional companion)

## Quick start

### Frontend
```bash
cd frontend
cp .env.example .env   # add Flutterwave / Supabase keys
npm install
npm run dev
# → http://localhost:5173
```

### Backend (optional)
```bash
cd backend
pip install -r requirements.txt
python main.py
# → http://localhost:8000/docs
```

### Supabase
1. Create a project at supabase.com
2. Run `supabase/schema.sql` in the SQL Editor
3. Promote your user to admin:
   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```

## Demo accounts

| Role     | Email                  | Password    |
|----------|------------------------|-------------|
| Admin    | admin@velvetride.com   | admin123    |
| Customer | customer@example.com   | customer123 |

## Flutterwave

1. Sign up at flutterwave.com
2. Copy your public test key into VITE_FLUTTERWAVE_PUBLIC_KEY
3. Checkout loads the Flutterwave v3 script and opens the payment modal
4. Production: always verify the transaction server-side before marking an order paid

## Project structure

```
sextoy-shop/
├── frontend/               # React + Vite
│   ├── src/
│   │   ├── components/     # Navbar, Cart, ProductCard, TrackOrderModal
│   │   ├── pages/          # Home, Shop, Checkout, Auth, Admin
│   │   ├── context/        # Auth + Cart
│   │   └── data/           # Seed products
│   └── .env.example
├── backend/                # FastAPI
├── supabase/
│   └── schema.sql          # Tables + RLS + track_order RPC
├── docs/
│   └── AUTH_METHODS.md     # Auth options explained
└── README.md
```

## Color tokens

```css
--navy: #0b1a2e;
--deep-blue: #12263f;
--orange: #ff6b35;
--off-white: #f8f7f5;
```

## Notes

Demo scaffold for learning and prototyping. Replace demo auth with Supabase, add real product images, configure Flutterwave webhooks, and harden RLS before any production use.
