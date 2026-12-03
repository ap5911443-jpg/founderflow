-- FounderFlow Initial PostgreSQL Schema for Supabase
-- Run this migration first, followed by 002_rls_policies.sql

create extension if not exists "pgcrypto";

-- 1. Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  avatar_url text,
  role text not null default 'founder' check (role in ('founder', 'admin')),
  onboarding_completed boolean not null default false,
  notifications_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Startups
create table if not exists public.startups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  website_url text not null default '',
  description text not null default '',
  category text not null default 'AI SaaS',
  stage text not null default 'Product development completed',
  goals jsonb not null default '[]'::jsonb,
  marketing_experience text not null default 'Beginner',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id)
);

-- 3. Subscriptions & Billing Events
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'starter', 'pro')),
  billing_interval text not null default 'month' check (billing_interval in ('month', 'year')),
  status text not null default 'inactive' check (status in ('inactive', 'trialing', 'active', 'past_due', 'canceled')),
  stripe_customer_id text,
  stripe_subscription_id text unique,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id)
);

create table if not exists public.billing_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  stripe_event_id text not null unique,
  event_type text not null,
  plan text,
  amount_cents integer not null default 0,
  currency text not null default 'usd',
  status text not null default 'succeeded',
  invoice_url text,
  created_at timestamptz not null default now()
);

-- 4. Master Roadmap Phases & Tasks
create table if not exists public.roadmap_phases (
  id uuid primary key default gen_random_uuid(),
  phase_number integer not null unique check (phase_number between 1 and 14),
  slug text not null unique,
  title text not null,
  subtitle text not null,
  summary text not null,
  expected_outcome text not null,
  accent_color text not null default '#8b5cf6'
);

create table if not exists public.master_tasks (
  id uuid primary key default gen_random_uuid(),
  phase_number integer not null references public.roadmap_phases(phase_number) on delete cascade,
  title text not null,
  explanation text not null,
  why_it_matters text not null,
  steps jsonb not null default '[]'::jsonb,
  recommended_tools jsonb not null default '[]'::jsonb,
  external_resources jsonb not null default '[]'::jsonb,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'critical')),
  estimated_minutes integer not null default 45,
  dependencies jsonb not null default '[]'::jsonb,
  completion_criteria text not null,
  is_optional boolean not null default false,
  sort_order integer not null default 0
);

-- 5. User-specific Roadmap Tasks
create table if not exists public.user_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  startup_id uuid references public.startups(id) on delete cascade,
  master_task_id uuid references public.master_tasks(id) on delete set null,
  phase_number integer not null check (phase_number between 1 and 14),
  title text not null,
  explanation text not null default '',
  why_it_matters text not null default '',
  steps jsonb not null default '[]'::jsonb,
  recommended_tools jsonb not null default '[]'::jsonb,
  external_resources jsonb not null default '[]'::jsonb,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'critical')),
  estimated_minutes integer not null default 45,
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'completed', 'blocked')),
  due_date date,
  dependencies jsonb not null default '[]'::jsonb,
  completion_criteria text not null default '',
  is_optional boolean not null default false,
  is_custom boolean not null default false,
  notes text not null default '',
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Launch Directory
create table if not exists public.launch_platforms (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  logo_key text not null,
  description text not null,
  website_url text not null,
  submission_url text not null,
  category text not null,
  pricing_type text not null default 'free' check (pricing_type in ('free', 'paid', 'freemium')),
  pricing_detail text not null default '',
  submission_requirements text not null default '',
  difficulty text not null default 'medium' check (difficulty in ('easy', 'medium', 'hard')),
  is_verified_policy boolean not null default false,
  verification_note text not null default 'Submission policies and fees change frequently. Verify current requirements directly on the official website.',
  sort_order integer not null default 0
);

create table if not exists public.user_launch_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  platform_id uuid not null references public.launch_platforms(id) on delete cascade,
  status text not null default 'not_submitted' check (status in ('not_submitted', 'preparing', 'submitted', 'featured', 'skipped')),
  is_favorite boolean not null default false,
  personal_notes text not null default '',
  submitted_at timestamptz,
  history jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  unique(user_id, platform_id)
);

-- 7. Marketing Playbook Guides
create table if not exists public.marketing_guides (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  channel_name text not null,
  category text not null,
  overview text not null,
  who_should_use text not null,
  why_it_works text not null,
  steps jsonb not null default '[]'::jsonb,
  estimated_cost text not null,
  difficulty text not null default 'beginner' check (difficulty in ('beginner', 'intermediate', 'advanced')),
  examples jsonb not null default '[]'::jsonb,
  templates jsonb not null default '[]'::jsonb,
  recommended_tools jsonb not null default '[]'::jsonb,
  useful_links jsonb not null default '[]'::jsonb,
  common_mistakes jsonb not null default '[]'::jsonb,
  performance_metrics jsonb not null default '[]'::jsonb,
  tier_required text not null default 'starter' check (tier_required in ('starter', 'pro'))
);

-- 8. Marketing Experiments
create table if not exists public.marketing_experiments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  startup_id uuid references public.startups(id) on delete cascade,
  title text not null,
  channel text not null,
  objective text not null default '',
  hypothesis text not null default '',
  budget_cents integer not null default 0,
  start_date date,
  end_date date,
  visitors integer not null default 0,
  signups integer not null default 0,
  activated_users integer not null default 0,
  paying_customers integer not null default 0,
  status text not null default 'planned' check (status in ('planned', 'running', 'completed', 'paused')),
  result_summary text not null default '',
  lessons_learned text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 9. Customer Acquisition CRM
create table if not exists public.crm_leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  startup_id uuid references public.startups(id) on delete cascade,
  name text not null,
  company text not null default '',
  website text not null default '',
  contact_source text not null default 'Cold Outreach',
  email text not null default '',
  social_profile text not null default '',
  contact_date date,
  follow_up_date date,
  status text not null default 'lead' check (status in ('lead', 'contacted', 'replied', 'demo_booked', 'converted', 'lost')),
  demo_booked boolean not null default false,
  converted boolean not null default false,
  revenue_cents integer not null default 0,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. Content Calendar
create table if not exists public.content_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  startup_id uuid references public.startups(id) on delete cascade,
  title text not null,
  platform text not null check (platform in ('x', 'linkedin', 'reddit', 'instagram', 'youtube', 'blog')),
  format text not null default 'Post',
  draft text not null default '',
  publish_date date,
  status text not null default 'idea' check (status in ('idea', 'draft', 'scheduled', 'published')),
  campaign text not null default '',
  performance_notes text not null default '',
  impressions integer not null default 0,
  clicks integer not null default 0,
  conversions integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 11. Competitor Research
create table if not exists public.competitors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  startup_id uuid references public.startups(id) on delete cascade,
  name text not null,
  website text not null default '',
  category text not null default '',
  pricing text not null default '',
  features jsonb not null default '[]'::jsonb,
  positioning text not null default '',
  strengths jsonb not null default '[]'::jsonb,
  weaknesses jsonb not null default '[]'::jsonb,
  marketing_channels jsonb not null default '[]'::jsonb,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 12. SaaS Analytics Snapshots (User-logged or verified integration synced)
create table if not exists public.analytics_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  startup_id uuid references public.startups(id) on delete cascade,
  recorded_date date not null,
  source_label text not null default 'Manual entry',
  total_customers integer not null default 0,
  active_users integer not null default 0,
  new_signups integer not null default 0,
  mrr_cents integer not null default 0,
  churn_rate numeric(5,2) not null default 0,
  cac_cents integer not null default 0,
  ltv_cents integer not null default 0,
  conversion_rate numeric(5,2) not null default 0,
  retention_rate numeric(5,2) not null default 0,
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- 13. Customer Retention Playbooks & Actions
create table if not exists public.retention_actions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  startup_id uuid references public.startups(id) on delete cascade,
  title text not null,
  category text not null default 'onboarding' check (category in ('onboarding', 'activation', 'churn_prevention', 'expansion')),
  trigger_condition text not null default '',
  action_plan text not null default '',
  status text not null default 'planned' check (status in ('planned', 'active', 'completed')),
  impact_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 14. Curated Resources
create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  category text not null,
  url text not null default '',
  resource_type text not null default 'Template',
  tier_required text not null default 'starter' check (tier_required in ('starter', 'pro')),
  created_at timestamptz not null default now()
);

-- Indexes for performance
create index if not exists idx_user_tasks_user_phase on public.user_tasks(user_id, phase_number);
create index if not exists idx_user_tasks_user_status on public.user_tasks(user_id, status);
create index if not exists idx_experiments_user on public.marketing_experiments(user_id);
create index if not exists idx_crm_leads_user_status on public.crm_leads(user_id, status);
create index if not exists idx_content_items_user_date on public.content_items(user_id, publish_date);
create index if not exists idx_analytics_user_date on public.analytics_snapshots(user_id, recorded_date);

-- Auto-create profile and default inactive subscription on auth signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    'founder'
  )
  on conflict (id) do nothing;

  insert into public.subscriptions (user_id, plan, status)
  values (new.id, 'free', 'inactive')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
