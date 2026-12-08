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
  rest_dates text[] not null default '{}',
  streak_days integer not null default 0,
  week_breakdown jsonb not null default '[]'::jsonb,
  recent_activity jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.profiles add column if not exists rest_dates text[] not null default '{}';

create index if not exists idx_profiles_honor_rank
  on public.profiles (honor_total desc, honor_week desc);

create table if not exists public.user_snapshots (
  user_id uuid primary key references auth.users(id) on delete cascade,
  snapshot jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Private 1-on-1 direct messages & nudges (strict RLS: sender & recipient only)
create table if not exists public.private_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  kind text not null default 'text',
  body text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_private_messages_pair
  on public.private_messages (created_at desc, sender_id, recipient_id);

-- Private DM / Buddy Requests (mutual acceptance required before messaging)
create table if not exists public.buddy_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references auth.users(id) on delete cascade,
  addressee_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_buddy_requests_pair
  on public.buddy_requests (least(requester_id, addressee_id), greatest(requester_id, addressee_id));

-- Expose tables to authenticated REST calls
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.user_snapshots to authenticated;
grant select, insert, delete on public.private_messages to authenticated;
grant select, insert, update, delete on public.buddy_requests to authenticated;

-- Enable Row-Level Security on every table
alter table public.profiles enable row level security;
alter table public.user_snapshots enable row level security;
alter table public.private_messages enable row level security;
alter table public.buddy_requests enable row level security;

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

-- Buddy request policies: only requester & addressee see; only addressee can accept/decline
drop policy if exists "buddy_requests_select_participants" on public.buddy_requests;
create policy "buddy_requests_select_participants"
  on public.buddy_requests for select
  to authenticated
  using ((select auth.uid()) = requester_id or (select auth.uid()) = addressee_id);

drop policy if exists "buddy_requests_insert_requester" on public.buddy_requests;
create policy "buddy_requests_insert_requester"
  on public.buddy_requests for insert
  to authenticated
  with check (
    (select auth.uid()) = requester_id
    and requester_id <> addressee_id
    and status = 'pending'
  );

drop policy if exists "buddy_requests_update_addressee" on public.buddy_requests;
create policy "buddy_requests_update_addressee"
  on public.buddy_requests for update
  to authenticated
  using ((select auth.uid()) = addressee_id)
  with check (
    (select auth.uid()) = addressee_id
    and status in ('accepted', 'declined')
  );

drop policy if exists "buddy_requests_delete_participant" on public.buddy_requests;
create policy "buddy_requests_delete_participant"
  on public.buddy_requests for delete
  to authenticated
  using ((select auth.uid()) = requester_id or (select auth.uid()) = addressee_id);

-- Private 1-on-1 message policies: ONLY participants with an ACCEPTED buddy_request can read or send
drop policy if exists "private_messages_select_participants" on public.private_messages;
create policy "private_messages_select_participants"
  on public.private_messages for select
  to authenticated
  using (
    ((select auth.uid()) = sender_id or (select auth.uid()) = recipient_id)
    and exists (
      select 1 from public.buddy_requests br
      where br.status = 'accepted'
        and (
          (br.requester_id = sender_id and br.addressee_id = recipient_id)
          or (br.requester_id = recipient_id and br.addressee_id = sender_id)
        )
    )
  );

drop policy if exists "private_messages_insert_sender" on public.private_messages;
create policy "private_messages_insert_sender"
  on public.private_messages for insert
  to authenticated
  with check (
    (select auth.uid()) = sender_id
    and sender_id <> recipient_id
    and length(trim(body)) > 0
    and length(body) <= 1000
    and exists (
      select 1 from public.buddy_requests br
      where br.status = 'accepted'
        and (
          (br.requester_id = sender_id and br.addressee_id = recipient_id)
          or (br.requester_id = recipient_id and br.addressee_id = sender_id)
        )
    )
  );

drop policy if exists "private_messages_delete_sender" on public.private_messages;
create policy "private_messages_delete_sender"
  on public.private_messages for delete
  to authenticated
  using ((select auth.uid()) = sender_id);
