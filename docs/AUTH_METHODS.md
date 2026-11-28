# User Authentication Methods – Velvet Ride

This project is designed to work with **Supabase Auth** in production. The current frontend ships with a **demo auth layer** (localStorage) so you can explore the full UX without configuring keys first.

---

## Recommended production approach: Supabase Auth

Supabase provides:

| Method | Use case |
|--------|----------|
| **Email + Password** | Classic signup / login |
| **Magic Link** | Passwordless email link |
| **OAuth** | Google, Apple, GitHub, etc. |
| **Phone / OTP** | SMS verification (optional) |

### Why Supabase Auth fits this store
- Built-in JWT sessions
- Works with Row Level Security (RLS) on Postgres
- Easy role claim via `profiles.role` (`customer` | `admin`)
- Guest checkout still possible (orders can have `user_id = null`)

### Implementation outline

1. Create a Supabase project and run `supabase/schema.sql`.
2. Install the client:
   ```bash
   npm install @supabase/supabase-js
   ```
3. Create `src/lib/supabase.js`:
   ```js
   import { createClient } from '@supabase/supabase-js'
   export const supabase = createClient(
     import.meta.env.VITE_SUPABASE_URL,
     import.meta.env.VITE_SUPABASE_ANON_KEY
   )
   ```
4. Replace the demo methods in `AuthContext.jsx`:
   - `login` → `supabase.auth.signInWithPassword({ email, password })`
   - `register` → `supabase.auth.signUp({ email, password, options: { data: { full_name } } })`
   - `logout` → `supabase.auth.signOut()`
   - Listen with `supabase.auth.onAuthStateChange`
5. Promote an admin:
   ```sql
   update public.profiles set role = 'admin' where email = 'you@example.com';
   ```

### Alternative auth methods (if not using Supabase)

| Method | Pros | Cons |
|--------|------|------|
| **JWT (FastAPI + PyJWT)** | Full control, works with existing Python backend | You must implement refresh, password hashing, email verification |
| **NextAuth / Auth.js** | Great for Next.js | This project is Vite React |
| **Clerk / Auth0** | Fast to ship, polished UI | Third-party cost, less tight RLS integration |
| **Firebase Auth** | Mature | Different ecosystem from Supabase Postgres |

For an adult e-commerce store that needs **discreet accounts**, strong privacy, and admin-only CMS access, **Supabase Auth + RLS** is the most coherent choice with the included SQL schema.

---

## Demo credentials (local only)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@velvetride.com | admin123 |
| Customer | customer@example.com | customer123 |

Never use these in production.
