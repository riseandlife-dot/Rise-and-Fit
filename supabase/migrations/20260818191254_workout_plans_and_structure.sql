-- Workout plan authoring: a plan belongs to one student and one professional,
-- structured into days, each with prescribed exercises. Only the owning
-- professional may write; the student may only ever read their own plans.

create table public.workout_plans (
  id uuid primary key default extensions.gen_random_uuid(),
  student_id uuid not null references public.profiles (id),
  professional_id uuid not null references public.profiles (id),
  title text not null,
  description text,
  status text not null default 'draft' check (status in ('draft', 'active', 'archived')),
  start_date date,
  end_date date,
  duplicated_from uuid references public.workout_plans (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.workout_plans.duplicated_from is
  'Self-reference set when a plan is created via the "duplicate" action, for traceability.';

create index workout_plans_student_idx on public.workout_plans (student_id);
create index workout_plans_professional_idx on public.workout_plans (professional_id);

create trigger set_workout_plans_updated_at
  before update on public.workout_plans
  for each row
  execute function public.set_updated_at();

-- A professional may only author a plan for a student they are actively
-- linked to, at both creation time and every subsequent edit; identity
-- columns are immutable after creation.
create or replace function public.validate_workout_plan_write()
returns trigger
language plpgsql
as $$
declare
  v_caller_role text;
begin
  if tg_op = 'INSERT' then
    select role into v_caller_role from public.profiles where id = auth.uid();
    if v_caller_role is distinct from 'professional' then
      raise exception 'only professionals can create workout plans';
    end if;
    new.professional_id := auth.uid();
  elsif new.student_id <> old.student_id or new.professional_id <> old.professional_id then
    raise exception 'workout_plans.student_id and professional_id are immutable';
  end if;

  if not public.is_active_link(new.student_id, auth.uid()) then
    raise exception 'no active link between this professional and student';
  end if;

  return new;
end;
$$;

create trigger validate_workout_plans_write
  before insert or update on public.workout_plans
  for each row
  execute function public.validate_workout_plan_write();

alter table public.workout_plans enable row level security;

create policy workout_plans_select
  on public.workout_plans for select
  to authenticated
  using (student_id = auth.uid() or professional_id = auth.uid());

create policy workout_plans_insert
  on public.workout_plans for insert
  to authenticated
  with check (true); -- role + active-link enforced by validate_workout_plans_write trigger

create policy workout_plans_update
  on public.workout_plans for update
  to authenticated
  using (professional_id = auth.uid())
  with check (professional_id = auth.uid());

-- Only draft plans can be deleted outright, so history referenced by logged
-- sessions is never silently lost; use status='archived' to retire a plan
-- that has already been used.
create policy workout_plans_delete_draft
  on public.workout_plans for delete
  to authenticated
  using (professional_id = auth.uid() and status = 'draft');

-- Day/session structure within a plan (e.g. "Day A - Push").
create table public.workout_plan_days (
  id uuid primary key default extensions.gen_random_uuid(),
  workout_plan_id uuid not null references public.workout_plans (id) on delete cascade,
  order_index int not null,
  label text not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index workout_plan_days_plan_idx on public.workout_plan_days (workout_plan_id);

create trigger set_workout_plan_days_updated_at
  before update on public.workout_plan_days
  for each row
  execute function public.set_updated_at();

alter table public.workout_plan_days enable row level security;

create policy workout_plan_days_select
  on public.workout_plan_days for select
  to authenticated
  using (
    exists (
      select 1 from public.workout_plans p
      where p.id = workout_plan_id
        and (p.student_id = auth.uid() or p.professional_id = auth.uid())
    )
  );

create policy workout_plan_days_write
  on public.workout_plan_days for all
  to authenticated
  using (
    exists (
      select 1 from public.workout_plans p
      where p.id = workout_plan_id
        and p.professional_id = auth.uid()
        and public.is_active_link(p.student_id, auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.workout_plans p
      where p.id = workout_plan_id
        and p.professional_id = auth.uid()
        and public.is_active_link(p.student_id, auth.uid())
    )
  );

-- Prescribed exercises within a day.
create table public.workout_plan_exercises (
  id uuid primary key default extensions.gen_random_uuid(),
  workout_plan_day_id uuid not null references public.workout_plan_days (id) on delete cascade,
  exercise_id uuid not null references public.exercise_catalog (id),
  order_index int not null,
  prescribed_sets int,
  prescribed_reps text,
  prescribed_load_kg numeric,
  prescribed_rest_seconds int,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.workout_plan_exercises.prescribed_reps is
  'Free text, not integer: needs to hold ranges ("8-12") or schemes like "AMRAP".';

create index workout_plan_exercises_day_idx on public.workout_plan_exercises (workout_plan_day_id);

create trigger set_workout_plan_exercises_updated_at
  before update on public.workout_plan_exercises
  for each row
  execute function public.set_updated_at();

alter table public.workout_plan_exercises enable row level security;

create policy workout_plan_exercises_select
  on public.workout_plan_exercises for select
  to authenticated
  using (
    exists (
      select 1 from public.workout_plan_days d
      join public.workout_plans p on p.id = d.workout_plan_id
      where d.id = workout_plan_day_id
        and (p.student_id = auth.uid() or p.professional_id = auth.uid())
    )
  );

create policy workout_plan_exercises_write
  on public.workout_plan_exercises for all
  to authenticated
  using (
    exists (
      select 1 from public.workout_plan_days d
      join public.workout_plans p on p.id = d.workout_plan_id
      where d.id = workout_plan_day_id
        and p.professional_id = auth.uid()
        and public.is_active_link(p.student_id, auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.workout_plan_days d
      join public.workout_plans p on p.id = d.workout_plan_id
      where d.id = workout_plan_day_id
        and p.professional_id = auth.uid()
        and public.is_active_link(p.student_id, auth.uid())
    )
  );
