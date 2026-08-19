-- Exercise catalog: a small global seed (created_by is null) plus entries a
-- professional can add themselves. Referenced by workout plan prescriptions
-- and by execution logs.

create table public.exercise_catalog (
  id uuid primary key default extensions.gen_random_uuid(),
  name text not null,
  muscle_group text,
  equipment text,
  video_url text,
  description text,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.exercise_catalog.created_by is
  'null = global/seeded exercise, not editable by clients. Set = owned by the professional who created it.';

create trigger set_exercise_catalog_updated_at
  before update on public.exercise_catalog
  for each row
  execute function public.set_updated_at();

-- Only a professional may create custom exercises, and only under their own
-- identity — stamped server-side rather than trusted from client input.
create or replace function public.stamp_exercise_catalog_owner()
returns trigger
language plpgsql
as $$
declare
  v_caller_role text;
begin
  -- No JWT in scope (migrations/seed running as a service role): trust the
  -- row as given, which is how the global (created_by is null) catalog gets
  -- seeded. Real client requests always carry a JWT, so this never weakens
  -- an actual user-facing insert.
  if auth.uid() is null then
    return new;
  end if;

  select role into v_caller_role from public.profiles where id = auth.uid();
  if v_caller_role is distinct from 'professional' then
    raise exception 'only professionals can add exercises to the catalog';
  end if;
  new.created_by := auth.uid();
  return new;
end;
$$;

create trigger stamp_exercise_catalog_owner
  before insert on public.exercise_catalog
  for each row
  execute function public.stamp_exercise_catalog_owner();

alter table public.exercise_catalog enable row level security;

-- The catalog itself isn't sensitive: any authenticated user can browse it.
create policy exercise_catalog_select_all
  on public.exercise_catalog for select
  to authenticated
  using (true);

create policy exercise_catalog_insert_professional
  on public.exercise_catalog for insert
  to authenticated
  with check (true); -- role + ownership enforced by stamp_exercise_catalog_owner trigger

create policy exercise_catalog_update_own
  on public.exercise_catalog for update
  to authenticated
  using (created_by = auth.uid())
  with check (created_by = auth.uid());

create policy exercise_catalog_delete_own
  on public.exercise_catalog for delete
  to authenticated
  using (created_by = auth.uid());
