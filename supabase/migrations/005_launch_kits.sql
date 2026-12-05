-- Persistent Launch Kit for 1-Click Multi-Directory Launch preparation & webhook dispatch
create table if not exists public.launch_kits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  startup_id uuid references public.startups(id) on delete set null,
  product_name text not null default '',
  website_url text not null default '',
  tagline text not null default '',
  description text not null default '',
  category text not null default 'AI SaaS',
  pricing_model text not null default 'freemium' check (pricing_model in ('free', 'freemium', 'paid', 'open_source')),
  features jsonb not null default '[]'::jsonb,
  logo_url text not null default '',
  image_urls jsonb not null default '[]'::jsonb,
  video_url text not null default '',
  maker_name text not null default '',
  maker_email text not null default '',
  twitter_handle text not null default '',
  webhook_url text not null default '',
  last_blast_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.launch_kits enable row level security;

create policy "Users can view their own launch kit"
  on public.launch_kits for select
  using (auth.uid() = user_id);

create policy "Users can insert their own launch kit"
  on public.launch_kits for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own launch kit"
  on public.launch_kits for update
  using (auth.uid() = user_id);
