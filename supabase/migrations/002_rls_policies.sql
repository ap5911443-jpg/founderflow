-- FounderFlow Row Level Security (RLS) Policies
-- Ensures strict user data isolation and role-based admin controls

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.startups enable row level security;
alter table public.subscriptions enable row level security;
alter table public.billing_events enable row level security;
alter table public.roadmap_phases enable row level security;
alter table public.master_tasks enable row level security;
alter table public.user_tasks enable row level security;
alter table public.launch_platforms enable row level security;
alter table public.user_launch_submissions enable row level security;
alter table public.marketing_guides enable row level security;
alter table public.marketing_experiments enable row level security;
alter table public.crm_leads enable row level security;
alter table public.content_items enable row level security;
alter table public.competitors enable row level security;
alter table public.analytics_snapshots enable row level security;
alter table public.retention_actions enable row level security;
alter table public.resources enable row level security;

-- Profiles: users read/update own profile; admins read all
create policy "Users can view own profile" on public.profiles
  for select using (auth.uid() = id or public.is_admin());
create policy "Users can update own profile" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));
create policy "Admins can update profiles" on public.profiles
  for update using (public.is_admin());

-- Startups: strict owner isolation
create policy "Users manage own startup" on public.startups
  for all using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id);

-- Subscriptions: users can only read own subscription; mutations happen via service_role webhook
create policy "Users read own subscription" on public.subscriptions
  for select using (auth.uid() = user_id or public.is_admin());

create policy "Users read own billing events" on public.billing_events
  for select using (auth.uid() = user_id or public.is_admin());

-- Master catalogs: readable by authenticated users, writable only by admins
create policy "Authenticated users read roadmap phases" on public.roadmap_phases
  for select using (true);
create policy "Admins manage roadmap phases" on public.roadmap_phases
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Authenticated users read master tasks" on public.master_tasks
  for select using (auth.role() = 'authenticated' or public.is_admin());
create policy "Admins manage master tasks" on public.master_tasks
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Authenticated users read launch platforms" on public.launch_platforms
  for select using (auth.role() = 'authenticated' or public.is_admin());
create policy "Admins manage launch platforms" on public.launch_platforms
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Authenticated users read marketing guides" on public.marketing_guides
  for select using (auth.role() = 'authenticated' or public.is_admin());
create policy "Admins manage marketing guides" on public.marketing_guides
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Authenticated users read resources" on public.resources
  for select using (auth.role() = 'authenticated' or public.is_admin());
create policy "Admins manage resources" on public.resources
  for all using (public.is_admin()) with check (public.is_admin());

-- User workspace tables: strict auth.uid() = user_id isolation
create policy "Users manage own tasks" on public.user_tasks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own launch submissions" on public.user_launch_submissions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own experiments" on public.marketing_experiments
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own CRM leads" on public.crm_leads
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own content calendar" on public.content_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own competitors" on public.competitors
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own analytics snapshots" on public.analytics_snapshots
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own retention actions" on public.retention_actions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
