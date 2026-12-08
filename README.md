# ICpEP.SE CIT-U Portal (v2.0)

Next.js 14 (App Router) + Supabase portal for the CIT-U Computer Engineering student organization.
Public landing/news/events (no login) · sign-up/login · five role-based interfaces
(Non-Member, Member, Officer, Faculty/Adviser, Admin) · profiles · messages · notifications · Officer↔Faculty mail ·
membership approval · masterlist upload · content management with image editor · analytics · audit log · light/dark mode.

## 1. Supabase setup
1. Open **SQL Editor** in https://efogzmrclgmwvtmgpqpk.supabase.co dashboard.
2. Run `supabase/migrations/0001_init.sql` **once** (tables, RLS, triggers, storage buckets `media` & `avatars`).
3. Optionally run `supabase/seed.sql` for sample posts/events.
4. **Authentication → URL Configuration**: set Site URL to your deployed URL and add `<site>/auth/callback` to Redirect URLs.
5. Sign up through the app, then promote your first admin in the SQL editor:
   `update public.profiles set role = 'admin' where email = 'you@cit.edu';`

## 2. Environment
Copy `.env.local.example` → `.env.local` and fill in:
- `NEXT_PUBLIC_SUPABASE_URL` (already set to your project)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` – Project Settings → API
- `SUPABASE_SERVICE_ROLE_KEY` – server only, needed for *Admin → Create user*. Never commit it.
- `NEXT_PUBLIC_SITE_URL` – e.g. `http://localhost:3000`

Without the anon key the app runs in **demo mode** (sample data; the login page offers one-click role previews).

## 3. Run
```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```
Deploy to Vercel: import the GitHub repo and add the same environment variables.

## Structure
- `app/(public)` landing, news, events, announcements, about, contact
- `app/(auth)` login, register, forgot/reset password, check-email, access-denied
- `app/app/*` signed-in area: home feed, events/calendar, registrations, membership, profile, messages, notifications,
  officer / faculty / admin sections, content management, mail, analytics
- `lib/actions.ts` server actions · `lib/data.ts` queries (Supabase with demo fallback) · `supabase/` SQL
- Palette from the ICpEP logo (#1B9BEF blue, #231F20 charcoal) with CSS-variable light/dark themes.
