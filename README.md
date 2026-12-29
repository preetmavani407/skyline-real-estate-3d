# SKYLINE — Premium 3D Real Estate & Apartment Booking Platform

**Tagline:** Discover. Visualize. Select. Book.  
**Market:** India · **Currency:** INR (₹ Lakhs / Crores) · **Languages:** English, ગુજરાતી (Gujarati), हिन्दी (Hindi)

## Tech Stack
- **Frontend:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide Icons, Recharts, TanStack Query, Zod, Sonner
- **3D Engine:** Three.js (`0.188.0`), React Three Fiber (`9.8.2`), Drei (`10.7.9`), GLTFLoader (custom `.glb`/`.gltf` support), 2D Fallback Matrix
- **Backend & DB:** Next.js API Routes & Proxy, Supabase (`@supabase/ssr`, `@supabase/supabase-js`), PostgreSQL 15+ (24 normalized tables, RLS, atomic `reserve_apartment` RPC)
- **Payments:** Razorpay (server-side orders, HMAC SHA-256 verification, raw-body webhooks, idempotency)

## Quick Start
```bash
npm install
cp .env.example .env.local
# Fill in Supabase / Razorpay test keys (optional for initial catalog preview)
npm run dev
```

## Supabase Database Setup
Run the three migrations in order against your Supabase project (via Supabase CLI `supabase db push` or SQL Editor):
1. `supabase/migrations/20261229000001_initial_schema.sql` — 24 normalized tables, constraints, partial unique double-booking lock index, indexes, `security_invoker` view, and atomic RPCs (`reserve_apartment`, `confirm_booking_payment`, `release_expired_reservations`).
2. `supabase/migrations/20261229000002_rls_and_storage.sql` — Row Level Security on every table (no deprecated `auth.role()`, no `user_metadata` trust), explicit grants, and Storage buckets (`project-media`, `models-3d`, `floor-plans`, `documents`).
3. `supabase/migrations/20261229000003_seed_data.sql` — 3 verified builders, 4 flagship projects, 12 amenities, Tower A (15 floors × 4 = 60 flats) & Tower B (12 floors × 4 = 48 flats), and sales reps.
4. `supabase/migrations/20261229000004_security_and_payment_hardening.sql` — Hardened `confirm_booking_payment` RPC (order reconciliation + expired-hold guard) and admin `resolve_booking_cancellation` RPC.
5. `supabase/migrations/20261229000005_revoke_internal_rpc_exec.sql` — Revokes `EXECUTE` on internal `SECURITY DEFINER` RPCs (`release_expired_reservations`, `rls_auto_enable`) from `anon`/`authenticated`.
6. `supabase/migrations/20261229000006_seed_remaining_projects.sql` — Seeds remaining 3 flagship projects' towers, floors & 170 units (`skyline-celestia`, `skyline-aurelia`, `skyline-verde` → 278 total units).

## Environment Variables
See `.env.example` for:
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` (use test mode `rzp_test_...` initially)
- `RESEND_API_KEY`, `EMAIL_FROM`
- `NEXT_PUBLIC_WHATSAPP_NUMBER`
- `NEXT_PUBLIC_MAPS_API_KEY`
- `AI_PROVIDER` (`gemini` | `openai`), `AI_API_KEY` (AI Concierge explicitly displays an unavailable state until configured)
- `CRON_SECRET` (secures `POST /api/bookings/release-expired` hold-expiry sweep)

## Interactive 3D Modes (`/explorer-3d`)
- **Full Building Mode**
- **Exploded View Mode** (vertical floor separation animation)
- **Floor Cutaway Mode**
- **Apartment View Mode**
- **Floor Navigation Mode**
- **Availability Mode** (Green: Available, Red: Booked, Grey: Sold, Orange: Temporarily Reserved)
- Custom `.glb` / `.gltf` file loader + **2D Fallback** toggle for low-performance devices.

## Deployment (Vercel)
Push to GitHub, import into Vercel, add environment variables from `.env.example`, and deploy.
