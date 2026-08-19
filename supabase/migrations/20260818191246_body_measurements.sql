-- Body measurement history, powering the student's evolution dashboard.
-- Can be logged by the student themselves or by an actively-linked
-- professional (e.g. an in-person assessment).

create table public.body_measurements (
  id uuid primary key default extensions.gen_random_uuid(),
  student_id uuid not null references public.profiles (id),
  recorded_by uuid not null references public.profiles (id),
  measured_at date not null default current_date,
  weight_kg numeric,
  body_fat_pct numeric,
  waist_cm numeric,
  hip_cm numeric,
  chest_cm numeric,
  arm_cm numeric,
  thigh_cm numeric,
  calf_cm numeric,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.body_measurements.recorded_by is
  'Who actually logged this entry (student or the linked professional) — stamped server-side, never trusted from client input.';

create index body_measurements_student_idx
  on public.body_measurements (student_id, measured_at desc);

create trigger set_body_measurements_updated_at
  before update on public.body_measurements
  for each row
  execute function public.set_updated_at();

-- Always trust the server for who is doing the recording, and never let
-- student_id be reassigned after creation.
create or replace function public.stamp_body_measurement_recorder()
returns trigger
language plpgsql
as $$
begin
  new.recorded_by := auth.uid();
  if tg_op = 'UPDATE' and new.student_id <> old.student_id then
    raise exception 'body_measurements.student_id is immutable';
  end if;
  return new;
end;
$$;

create trigger stamp_body_measurements_recorder
  before insert or update on public.body_measurements
  for each row
  execute function public.stamp_body_measurement_recorder();

alter table public.body_measurements enable row level security;

create policy body_measurements_select
  on public.body_measurements for select
  to authenticated
  using (
    student_id = auth.uid()
    or public.is_active_link(student_id, auth.uid())
  );

create policy body_measurements_insert
  on public.body_measurements for insert
  to authenticated
  with check (
    student_id = auth.uid()
    or public.is_active_link(student_id, auth.uid())
  );

-- A student may always edit their own history; a professional may only edit
-- entries they themselves recorded, and only while still actively linked.
create policy body_measurements_update
  on public.body_measurements for update
  to authenticated
  using (
    student_id = auth.uid()
    or (recorded_by = auth.uid() and public.is_active_link(student_id, auth.uid()))
  )
  with check (
    student_id = auth.uid()
    or (recorded_by = auth.uid() and public.is_active_link(student_id, auth.uid()))
  );

create policy body_measurements_delete
  on public.body_measurements for delete
  to authenticated
  using (
    student_id = auth.uid()
    or (recorded_by = auth.uid() and public.is_active_link(student_id, auth.uid()))
  );
