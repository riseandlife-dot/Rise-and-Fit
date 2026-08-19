-- What the student actually did: one row per training session, with
-- per-set logs capturing load/reps/pain. Professionals can read but never
-- write execution data — this is the student's own record.

create table public.workout_sessions (
  id uuid primary key default extensions.gen_random_uuid(),
  workout_plan_id uuid not null references public.workout_plans (id),
  workout_plan_day_id uuid references public.workout_plan_days (id),
  student_id uuid not null references public.profiles (id),
  performed_at timestamptz not null default now(),
  overall_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.workout_sessions.workout_plan_day_id is
  'Nullable: allows logging an ad-hoc session outside the plan''s template days.';

create index workout_sessions_student_idx on public.workout_sessions (student_id, performed_at desc);
create index workout_sessions_plan_idx on public.workout_sessions (workout_plan_id);

create trigger set_workout_sessions_updated_at
  before update on public.workout_sessions
  for each row
  execute function public.set_updated_at();

-- A student may only log a session against a plan actually assigned to
-- them, and (if given) a day that actually belongs to that plan. student_id
-- is always stamped server-side, never trusted from client input.
create or replace function public.validate_workout_session()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'INSERT' then
    new.student_id := auth.uid();
  elsif new.workout_plan_id <> old.workout_plan_id
    or new.student_id <> old.student_id
    or coalesce(new.workout_plan_day_id, '00000000-0000-0000-0000-000000000000')
       <> coalesce(old.workout_plan_day_id, '00000000-0000-0000-0000-000000000000') then
    raise exception 'workout_sessions.workout_plan_id, workout_plan_day_id and student_id are immutable';
  end if;

  if not exists (
    select 1 from public.workout_plans p
    where p.id = new.workout_plan_id and p.student_id = auth.uid()
  ) then
    raise exception 'workout_plan_id must reference a plan assigned to the current student';
  end if;

  if new.workout_plan_day_id is not null and not exists (
    select 1 from public.workout_plan_days d
    where d.id = new.workout_plan_day_id and d.workout_plan_id = new.workout_plan_id
  ) then
    raise exception 'workout_plan_day_id must belong to workout_plan_id';
  end if;

  return new;
end;
$$;

create trigger validate_workout_sessions_write
  before insert or update on public.workout_sessions
  for each row
  execute function public.validate_workout_session();

alter table public.workout_sessions enable row level security;

create policy workout_sessions_select
  on public.workout_sessions for select
  to authenticated
  using (
    student_id = auth.uid()
    or public.is_active_link(student_id, auth.uid())
  );

create policy workout_sessions_insert
  on public.workout_sessions for insert
  to authenticated
  with check (student_id = auth.uid());

create policy workout_sessions_update
  on public.workout_sessions for update
  to authenticated
  using (student_id = auth.uid())
  with check (student_id = auth.uid());

create policy workout_sessions_delete
  on public.workout_sessions for delete
  to authenticated
  using (student_id = auth.uid());

-- Actual sets performed. Deliberately per-set (not one aggregate row per
-- exercise per session) to match how strength training is really tracked;
-- group by exercise_id in the UI for a per-exercise view.
create table public.workout_exercise_logs (
  id uuid primary key default extensions.gen_random_uuid(),
  workout_session_id uuid not null references public.workout_sessions (id) on delete cascade,
  workout_plan_exercise_id uuid references public.workout_plan_exercises (id),
  exercise_id uuid not null references public.exercise_catalog (id),
  set_number int not null default 1,
  reps_completed int,
  load_kg numeric,
  pain_level smallint check (pain_level between 0 and 10),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.workout_exercise_logs.exercise_id is
  'Denormalized from workout_plan_exercises so log history survives later edits to the plan.';
comment on column public.workout_exercise_logs.workout_plan_exercise_id is
  'Nullable: traceable back to the original prescription when the set followed one; null for ad-hoc entries.';

create index workout_exercise_logs_session_idx on public.workout_exercise_logs (workout_session_id);

create trigger set_workout_exercise_logs_updated_at
  before update on public.workout_exercise_logs
  for each row
  execute function public.set_updated_at();

alter table public.workout_exercise_logs enable row level security;

create policy workout_exercise_logs_select
  on public.workout_exercise_logs for select
  to authenticated
  using (
    exists (
      select 1 from public.workout_sessions s
      where s.id = workout_session_id
        and (s.student_id = auth.uid() or public.is_active_link(s.student_id, auth.uid()))
    )
  );

create policy workout_exercise_logs_write
  on public.workout_exercise_logs for all
  to authenticated
  using (
    exists (
      select 1 from public.workout_sessions s
      where s.id = workout_session_id and s.student_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.workout_sessions s
      where s.id = workout_session_id and s.student_id = auth.uid()
    )
  );
