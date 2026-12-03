-- FounderFlow Migration 004: Polar Payment Gateway & Webhook Idempotency
-- Run after 001_initial_schema.sql, 002_rls_policies.sql, and 003_seed_master_content.sql

-- 1. Extend subscriptions table for Polar identifiers and paused status
alter table public.subscriptions
  drop constraint if exists subscriptions_status_check;

alter table public.subscriptions
  add constraint subscriptions_status_check
  check (status in ('inactive', 'trialing', 'active', 'past_due', 'canceled', 'paused'));

alter table public.subscriptions
  add column if not exists payment_provider text not null default 'polar',
  add column if not exists polar_customer_id text,
  add column if not exists polar_subscription_id text unique,
  add column if not exists polar_product_id text;

create index if not exists idx_subscriptions_polar_customer
  on public.subscriptions(polar_customer_id);

-- 2. Webhook Idempotency Log (prevents duplicate webhook delivery processing)
create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (provider in ('polar', 'stripe')),
  webhook_id text not null,
  event_type text not null,
  status text not null default 'processing' check (status in ('processing', 'processed', 'failed')),
  payload_summary jsonb not null default '{}'::jsonb,
  processed_at timestamptz not null default now(),
  unique(provider, webhook_id)
);

alter table public.webhook_events enable row level security;

create policy "Admins can inspect webhook events" on public.webhook_events
  for select using (public.is_admin());
