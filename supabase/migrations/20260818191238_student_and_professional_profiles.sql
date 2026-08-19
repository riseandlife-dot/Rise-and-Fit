-- 1:1 role-specific extensions of `profiles`, plus the signup trigger that
-- creates a profiles row (and the matching extension stub) for every new
-- auth.users row. Detailed fields (goals, bio, etc.) are filled in later via
-- an app-level onboarding UPDATE, not by the trigger itself.

create table public.student_profiles (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  height_cm numeric,
  starting_weight_kg numeric,
  primary_goal text,
  goal_notes text,
  activity_level text,
  medical_restrictions text,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.student_profiles.onboarding_completed is
  'Set true by the app once the post-signup onboarding form is submitted — an explicit flag rather than inferring "done" from which fields happen to be non-null.';

create trigger set_student_profiles_updated_at
  before update on public.student_profiles
  for each row
  execute function public.set_updated_at();

alter table public.student_profiles enable row level security;

create policy student_profiles_select_own
  on public.student_profiles for select
  to authenticated
  using (profile_id = auth.uid());

create policy student_profiles_update_own
  on public.student_profiles for update
  to authenticated
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

-- Generates a short, unique, human-typeable invite code (e.g. "A1B2C3D4").
create or replace function public.generate_invite_code()
returns text
language plpgsql
as $$
declare
  candidate text;
begin
  loop
    candidate := upper(substr(encode(extensions.gen_random_bytes(6), 'hex'), 1, 8));
    exit when not exists (
      select 1 from public.professional_profiles where invite_code = candidate
    );
  end loop;
  return candidate;
end;
$$;

create table public.professional_profiles (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  professional_type_id smallint not null references public.professional_types (id),
  bio text,
  certifications text,
  registration_number text,
  invite_code text not null unique default public.generate_invite_code(),
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.professional_profiles.registration_number is
  'Optional professional registry number (e.g. CREF for personal trainers in Brazil).';
comment on column public.professional_profiles.invite_code is
  'Regenerable code a student redeems (redeem_invite_code RPC) to self-link to this professional.';

create trigger set_professional_profiles_updated_at
  before update on public.professional_profiles
  for each row
  execute function public.set_updated_at();

alter table public.professional_profiles enable row level security;

-- Professional profiles are readable by any authenticated user (lays the
-- groundwork for a future "find a trainer" directory) but only editable by
-- their owner.
create policy professional_profiles_select_all
  on public.professional_profiles for select
  to authenticated
  using (true);

create policy professional_profiles_update_own
  on public.professional_profiles for update
  to authenticated
  using (profile_id = auth.uid())
  with check (profile_id = auth.uid());

-- The invite_code column default only fires on INSERT, so regenerating it
-- later needs an explicit RPC rather than a plain client-side UPDATE
-- (which would also let a caller set an arbitrary/colliding code).
create or replace function public.regenerate_invite_code()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_caller_role text;
  v_new_code text;
begin
  select role into v_caller_role from public.profiles where id = auth.uid();
  if v_caller_role is distinct from 'professional' then
    raise exception 'only professionals have an invite code';
  end if;

  v_new_code := public.generate_invite_code();

  update public.professional_profiles
  set invite_code = v_new_code
  where profile_id = auth.uid();

  return v_new_code;
end;
$$;

grant execute on function public.regenerate_invite_code() to authenticated;

-- Signup trigger: reads role/full_name from auth.users metadata and creates
-- the profiles row plus the matching role-specific stub. SECURITY DEFINER so
-- it can write despite the tables having no client-facing INSERT policy.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
  v_full_name text;
  v_personal_trainer_type_id smallint;
begin
  v_role := coalesce(new.raw_user_meta_data ->> 'role', 'student');
  if v_role not in ('student', 'professional') then
    v_role := 'student';
  end if;

  v_full_name := coalesce(new.raw_user_meta_data ->> 'full_name', '');

  insert into public.profiles (id, role, full_name, email)
  values (new.id, v_role, v_full_name, new.email);

  if v_role = 'student' then
    insert into public.student_profiles (profile_id) values (new.id);
  else
    select id into v_personal_trainer_type_id
    from public.professional_types
    where code = 'personal_trainer';

    insert into public.professional_profiles (profile_id, professional_type_id)
    values (new.id, v_personal_trainer_type_id);
  end if;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();
