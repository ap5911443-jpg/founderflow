# FounderFlow — SaaS Founder Growth Command Center

FounderFlow is a full-stack SaaS web application built with Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, Recharts, Supabase Auth & PostgreSQL, and Stripe Billing.

## Architecture Highlights

- **Public Marketing Experience (`/`)**: 13-section animated dark-luxury landing page with 3D-style hero command center, platform marquee, problem illustrations, 4-step workflow, 6 distinct feature showcases, interactive 14-phase timeline, 15 clickable marketing channel playbooks, clearly labeled Sample Demo Data preview, monthly/annual pricing toggle, FAQ accordion, and full footer pages (`/blog`, `/contact`, `/privacy`, `/terms`, `/refund-policy`).
- **Authentication & Onboarding**: Email/password signup & login, email verification, password reset, Google OAuth via Supabase Auth, and a 6-step onboarding flow that saves your startup profile and seeds your personalized 14-phase roadmap.
- **Founder Command Center (`/dashboard`)**:
  - Overview with database-driven charts & KPIs
  - My Startup editor
  - Startup Roadmap (Timeline + Kanban views, custom tasks, 14 phases)
  - Master Checklist (search, priority/phase/status filters, due dates, notes)
  - Launch Directory (15+ platforms, favorites, submission status & history, honest unverified-policy labeling)
  - Marketing Playbook (17 execution guides with templates & KPIs)
  - Marketing Experiments Tracker (budgets, visitors, signups, CAC, lessons learned)
  - Content Calendar (Calendar, Board & Table views)
  - Customer Acquisition CRM (Kanban pipeline & Table view)
  - Competitor Research & Comparison (Pro)
  - SaaS Analytics & Unit Economics (Pro, zero fabricated data)
  - Customer Retention Workflows (Pro)
  - Tools & Resources, Settings (JSON export & account deletion), Billing
- **Protected Admin Control Plane (`/admin`)**: Role-based access control (`role = 'admin'`) for user/subscription metrics, role management, launch directory, marketing guides, and resource management.

## Setup for Cloud Production (Supabase + Polar / Stripe)

1. Copy `.env.example` to `.env.local` and populate:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - **Polar Billing (Primary Payment Gateway)**:
     - `POLAR_ACCESS_TOKEN`
     - `POLAR_WEBHOOK_SECRET`
     - `POLAR_ENVIRONMENT` (`sandbox` for local/staging, `production` for live)
     - `POLAR_PRODUCT_STARTER_MONTHLY`, `POLAR_PRODUCT_STARTER_ANNUAL`, `POLAR_PRODUCT_PRO_MONTHLY`, `POLAR_PRODUCT_PRO_ANNUAL`
   - **Stripe Billing (Optional / Legacy)**:
     - `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`
     - `STRIPE_PRICE_STARTER_MONTHLY`, `STRIPE_PRICE_STARTER_ANNUAL`, `STRIPE_PRICE_PRO_MONTHLY`, `STRIPE_PRICE_PRO_ANNUAL`
2. Run the SQL migrations in order in your Supabase SQL Editor:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/migrations/003_seed_master_content.sql`
   - `supabase/migrations/004_polar_billing.sql`
3. Configure **Polar Webhooks** in your Polar Dashboard (**Settings → Webhooks**):
   - Production Endpoint URL: `https://<your-domain>/api/webhooks/polar`
   - Signing Secret: copy the generated secret into `POLAR_WEBHOOK_SECRET`
   - Subscribe to events:
     - `subscription.created`
     - `subscription.active`
     - `subscription.updated`
     - `subscription.canceled`
     - `subscription.revoked`
     - `subscription.past_due`
     - `subscription.uncanceled`
     - `subscription.resumed`
     - `subscription.paused`
     - `subscription.cycled`
     - `order.paid`
     - `order.refunded`
   - The route verifies Standard Webhooks HMAC-SHA256 signatures via `@polar-sh/sdk/2026-10` (`webhooks.validateEvent`), enforces atomic idempotency via `public.webhook_events` (`provider, webhook_id`), and synchronizes `public.subscriptions` + `public.billing_events` in Supabase (or local SQLite in dev).
4. Optional Stripe Webhook pointing to `/api/billing/webhook` for:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`
   - `invoice.payment_failed`

### Local Testing for Polar Webhooks

1. Set `POLAR_WEBHOOK_SECRET` in `.env.local` and start the app (`pnpm dev`).
2. Expose `http://localhost:3000/api/webhooks/polar` using a tunnel (such as ngrok or Cloudflare Tunnel) and point a Polar **Sandbox** webhook to `https://<your-tunnel-url>/api/webhooks/polar`, OR run the Polar webhook integration test suite with `pnpm test`.
3. Pass `metadata: { userId: "<supabase_user_id>" }` (or `customer_external_id` matching the user ID, or matching customer email) when creating Polar Checkouts so FounderFlow maps events directly to the user's Supabase account.

> **Local Development Mode**: When `NEXT_PUBLIC_SUPABASE_URL` is not configured, FounderFlow automatically runs with Node 24's built-in `node:sqlite` (`data/founderflow.sqlite`) and signed HTTP-only session cookies so every feature can be tested locally.

## Scripts

- `pnpm dev` — Start development server
- `pnpm run typecheck` — Run TypeScript compiler checks
- `pnpm test` — Run Vitest suite
- `pnpm run build` — Production Next.js build
