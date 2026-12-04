-- Connected external Analytics & Retention tools (per user)
create table if not exists public.tool_integrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  startup_id uuid references public.startups(id) on delete cascade,
  provider text not null check (provider in ('stripe', 'polar', 'posthog', 'ga4', 'resend', 'intercom')),
  scope text not null default 'both' check (scope in ('analytics', 'retention', 'both')),
  label text not null default '',
  credentials_json jsonb not null default '{}'::jsonb,
  status text not null default 'connected' check (status in ('connected', 'error')),
  last_synced_at timestamptz,
  last_sync_summary text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, provider)
);

alter table public.tool_integrations enable row level security;

create policy "Users manage own integrations" on public.tool_integrations
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
