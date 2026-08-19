-- Core identity: one `profiles` row per auth.users row, plus the extensible
-- lookup of professional types (personal trainer today; nutritionist,
-- physiotherapist, etc. added later via INSERT, never via ALTER TYPE).

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('student', 'professional', 'admin')),
  full_name text not null,
  email text not null,
  phone text,
  avatar_url text,
  birth_date date,
  gender text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is
  'One row per auth.users row. Created by the handle_new_user trigger (see student_and_professional_profiles migration) — never inserted directly by clients.';
comment on column public.profiles.role is
  'student | professional | admin. Admin has no dedicated tables/UI yet (reserved for a future module) but is modeled now so it never blocks that addition.';

create trigger set_profiles_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

-- Role is assigned once at signup and must never be self-changed via UPDATE.
create or replace function public.prevent_role_change()
returns trigger
language plpgsql
as $$
begin
  if new.role <> old.role then
    raise exception 'profiles.role cannot be changed after creation';
  end if;
  return new;
end;
$$;

create trigger prevent_profiles_role_change
  before update on public.profiles
  for each row
  execute function public.prevent_role_change();

alter table public.profiles enable row level security;

-- Every authenticated user can always read and update their own profile.
-- Cross-role visibility (professional -> linked student) is added by the
-- student_professional_links migration, once that table exists.
create policy profiles_select_own
  on public.profiles for select
  to authenticated
  using (id = auth.uid());

create policy profiles_update_own
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- No INSERT/DELETE policies: rows are created only by the handle_new_user
-- trigger (SECURITY DEFINER, runs as table owner which bypasses RLS) and are
-- never deleted directly (cascades from auth.users deletion instead).

-- Extensible catalog of professional types. A lookup table (not an enum) so
-- new professional roles can be added with a plain INSERT.
create table public.professional_types (
  id smallint primary key generated always as identity,
  code text not null unique,
  label text not null,
  created_at timestamptz not null default now()
);

comment on table public.professional_types is
  'Extensible list of professional roles. Phase 1 seeds only personal_trainer; nutritionist/physiotherapist/etc. are added later via INSERT.';

alter table public.professional_types enable row level security;

create policy professional_types_select_all
  on public.professional_types for select
  to authenticated
  using (true);

-- No write policies: this reference table is maintained by migrations only.

insert into public.professional_types (code, label)
values ('personal_trainer', 'Personal Trainer');
