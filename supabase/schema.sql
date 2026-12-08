-- Death Note · Supabase Schema & Strict Row-Level Security (RLS)
-- Paste this script once into Supabase Dashboard -> SQL Editor -> Run

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null default '',
  theme text not null default 'deathnote',
  question_track text not null default '450',
  honor_total integer not null default 0,
  honor_week integer not null default 0,
  honor_rank text not null default 'Investigator',
  study_today_sec integer not null default 0,
  study_week_sec integer not null default 0,
  study_month_sec integer not null default 0,
  study_total_sec integer not null default 0,
  lc_total integer not null default 0,
  lc_core250 integer not null default 0,
  lc_week integer not null default 0,
  lc_easy integer not null default 0,
  lc_medium integer not null default 0,
  lc_hard integer not null default 0,
  health_today_met integer not null default 0,
  health_today_total integer not null default 4,
  health_week_score integer not null default 0,
  goals_done_total integer not null default 0,
  active_days_7 integer not null default 0,
  missed_days_7 integer not null default 7,
  missed_dates_7 text[] not null default '{}',
  streak_days integer not null default 0,
  week_breakdown jsonb not null default '[]'::jsonb,
  recent_activity jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_honor_rank
  on public.profiles (honor_total desc, honor_week desc);

create table if not exists public.user_snapshots (
  user_id uuid primary key references auth.users(id) on delete cascade,
  snapshot jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Expose tables to authenticated REST calls
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.user_snapshots to authenticated;

-- Enable Row-Level Security on every table
alter table public.profiles enable row level security;
alter table public.user_snapshots enable row level security;

-- Profiles policies: visible to signed-in buddies, writable only by owner
drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated"
  on public.profiles for select
  to authenticated
  using (true);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own"
  on public.profiles for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Private snapshots policies: strictly private to owner
drop policy if exists "snapshots_select_own" on public.user_snapshots;
create policy "snapshots_select_own"
  on public.user_snapshots for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "snapshots_insert_own" on public.user_snapshots;
create policy "snapshots_insert_own"
  on public.user_snapshots for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "snapshots_update_own" on public.user_snapshots;
create policy "snapshots_update_own"
  on public.user_snapshots for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "snapshots_delete_own" on public.user_snapshots;
create policy "snapshots_delete_own"
  on public.user_snapshots for delete
  to authenticated
  using ((select auth.uid()) = user_id);
