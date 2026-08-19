-- Strava integration: per-student OAuth connection plus synced activities.
-- Tokens are sensitive (they let anyone impersonate the student's Strava
-- session), so this table intentionally has no professional-visible
-- policy at all — only the owning student can ever read/write it, and in
-- practice the app only touches it from trusted server-side code running
-- as that student's own session (never the browser directly, though RLS
-- alone would still contain a client-side attempt to their own row).

create table public.strava_connections (
  id uuid primary key default extensions.gen_random_uuid(),
  student_id uuid not null unique references public.profiles (id),
  strava_athlete_id bigint not null unique,
  access_token text not null,
  refresh_token text not null,
  expires_at timestamptz not null,
  scope text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.strava_connections is
  'One row per student who has connected Strava. access_token/refresh_token are only ever read/written by trusted server-side code (OAuth callback route, sync action) running as that student''s own session — never exposed to other users via RLS.';

create trigger set_strava_connections_updated_at
  before update on public.strava_connections
  for each row
  execute function public.set_updated_at();

-- Always trust the server session for ownership, and keep the Strava
-- athlete identity immutable once linked (disconnect + reconnect instead
-- of silently repointing an existing row at a different athlete).
create or replace function public.stamp_strava_connection_owner()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' then
    new.student_id := auth.uid();
  elsif new.student_id <> old.student_id or new.strava_athlete_id <> old.strava_athlete_id then
    raise exception 'strava_connections.student_id and strava_athlete_id are immutable';
  end if;
  return new;
end;
$$;

create trigger stamp_strava_connections_owner
  before insert or update on public.strava_connections
  for each row
  execute function public.stamp_strava_connection_owner();

alter table public.strava_connections enable row level security;

create policy strava_connections_select_own
  on public.strava_connections for select
  to authenticated
  using (student_id = auth.uid());

create policy strava_connections_insert_own
  on public.strava_connections for insert
  to authenticated
  with check (true); -- ownership enforced by stamp_strava_connections_owner trigger

create policy strava_connections_update_own
  on public.strava_connections for update
  to authenticated
  using (student_id = auth.uid())
  with check (student_id = auth.uid());

create policy strava_connections_delete_own
  on public.strava_connections for delete
  to authenticated
  using (student_id = auth.uid());

-- Activities pulled from Strava. Visible to an actively-linked professional
-- (same visibility rule as body_measurements/workout data) since this is
-- just another facet of the student's training history.
create table public.strava_activities (
  id uuid primary key default extensions.gen_random_uuid(),
  student_id uuid not null references public.profiles (id),
  strava_activity_id bigint not null unique,
  type text not null,
  name text,
  distance_m numeric,
  moving_time_seconds integer,
  average_heartrate numeric,
  calories numeric,
  started_at timestamptz,
  created_at timestamptz not null default now()
);

comment on column public.strava_activities.type is
  'Strava''s own activity type string (Run, Ride, Walk, Swim, ...), stored as-is rather than an enum since Strava adds new types over time.';

create index strava_activities_student_idx on public.strava_activities (student_id, started_at desc);

-- Always trust the server session for ownership; the Strava activity
-- identity is immutable (re-syncing updates other fields via upsert, never
-- reassigns which student/activity a row represents).
create or replace function public.stamp_strava_activity_owner()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' then
    new.student_id := auth.uid();
  elsif new.student_id <> old.student_id or new.strava_activity_id <> old.strava_activity_id then
    raise exception 'strava_activities.student_id and strava_activity_id are immutable';
  end if;
  return new;
end;
$$;

create trigger stamp_strava_activities_owner
  before insert or update on public.strava_activities
  for each row
  execute function public.stamp_strava_activity_owner();

alter table public.strava_activities enable row level security;

create policy strava_activities_select
  on public.strava_activities for select
  to authenticated
  using (
    student_id = auth.uid()
    or public.is_active_link(student_id, auth.uid())
  );

-- Insert and update (not just insert) so a sync can use INSERT ... ON
-- CONFLICT (strava_activity_id) DO UPDATE to refresh existing rows.
create policy strava_activities_insert_own
  on public.strava_activities for insert
  to authenticated
  with check (true); -- ownership enforced by stamp_strava_activities_owner trigger

create policy strava_activities_update_own
  on public.strava_activities for update
  to authenticated
  using (student_id = auth.uid())
  with check (student_id = auth.uid());
