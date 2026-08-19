-- The student <-> professional relationship: request/invite state machine,
-- the trusted RPCs that create links (never a direct client INSERT, which
-- would otherwise leak the user directory through RLS), and the cross-role
-- read policies on profiles/student_profiles that depend on an active link.

create table public.student_professional_links (
  id uuid primary key default extensions.gen_random_uuid(),
  student_id uuid not null references public.profiles (id),
  professional_id uuid not null references public.profiles (id),
  status text not null default 'pending' check (status in ('pending', 'active', 'declined', 'ended')),
  initiated_by text not null check (initiated_by in ('student', 'professional')),
  requested_at timestamptz not null default now(),
  responded_at timestamptz,
  ended_at timestamptz,
  ended_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.student_professional_links is
  'State machine for the student/professional relationship. Rows are only ever created via the request_student_link / redeem_invite_code RPCs, never a direct client INSERT.';

-- Only one open (pending or active) relationship per pair at a time; a new
-- request can be made again after a prior one ends.
create unique index student_professional_links_open_unique
  on public.student_professional_links (student_id, professional_id)
  where status in ('pending', 'active');

create index student_professional_links_student_idx
  on public.student_professional_links (student_id);
create index student_professional_links_professional_idx
  on public.student_professional_links (professional_id);

create trigger set_student_professional_links_updated_at
  before update on public.student_professional_links
  for each row
  execute function public.set_updated_at();

-- A CHECK constraint can't reference other rows, so role validity is
-- enforced by trigger instead.
create or replace function public.validate_link_roles()
returns trigger
language plpgsql
as $$
declare
  v_student_role text;
  v_professional_role text;
begin
  select role into v_student_role from public.profiles where id = new.student_id;
  select role into v_professional_role from public.profiles where id = new.professional_id;

  if v_student_role is distinct from 'student' then
    raise exception 'student_id must reference a profile with role = student';
  end if;

  if v_professional_role not in ('professional', 'admin') then
    raise exception 'professional_id must reference a profile with role = professional or admin';
  end if;

  return new;
end;
$$;

create trigger validate_student_professional_links_roles
  before insert on public.student_professional_links
  for each row
  execute function public.validate_link_roles();

-- Business rules for status transitions live in the database, not just the
-- app: identity/timestamp columns are immutable, only the participant on the
-- correct side of a transition may perform it, and responded_at/ended_at/
-- ended_by are stamped server-side rather than trusted from client input.
create or replace function public.validate_link_transition()
returns trigger
language plpgsql
as $$
begin
  if new.student_id <> old.student_id
    or new.professional_id <> old.professional_id
    or new.initiated_by <> old.initiated_by
    or new.requested_at <> old.requested_at then
    raise exception 'student_id, professional_id, initiated_by and requested_at are immutable';
  end if;

  if old.status = 'pending' and new.status in ('active', 'declined') then
    if auth.uid() <> old.student_id then
      raise exception 'only the student can accept or decline a pending link request';
    end if;
    new.responded_at := now();
  elsif old.status = 'active' and new.status = 'ended' then
    if auth.uid() not in (old.student_id, old.professional_id) then
      raise exception 'only the student or professional in the link can end it';
    end if;
    new.ended_at := now();
    new.ended_by := auth.uid();
  elsif old.status = new.status then
    raise exception 'no-op update: status must change';
  else
    raise exception 'invalid status transition: % -> %', old.status, new.status;
  end if;

  return new;
end;
$$;

create trigger validate_student_professional_links_transition
  before update on public.student_professional_links
  for each row
  execute function public.validate_link_transition();

alter table public.student_professional_links enable row level security;

create policy links_select_participant
  on public.student_professional_links for select
  to authenticated
  using (student_id = auth.uid() or professional_id = auth.uid());

-- RLS grants only row ownership here; validate_link_transition() enforces
-- which transitions are actually allowed.
create policy links_update_participant
  on public.student_professional_links for update
  to authenticated
  using (student_id = auth.uid() or professional_id = auth.uid())
  with check (student_id = auth.uid() or professional_id = auth.uid());

-- No INSERT policy: rows are created only by the SECURITY DEFINER RPCs below.

-- Shared helper used by every other table's RLS policies to ask "does this
-- professional currently have an active link to this student?".
create or replace function public.is_active_link(p_student_id uuid, p_professional_id uuid)
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.student_professional_links
    where student_id = p_student_id
      and professional_id = p_professional_id
      and status = 'active'
  );
$$;

-- Now that the link table exists, add the cross-role read policies: a
-- professional may read (but never write) the profile/student_profile of a
-- student they are actively linked to.
create policy profiles_select_linked_student
  on public.profiles for select
  to authenticated
  using (role = 'student' and public.is_active_link(id, auth.uid()));

create policy student_profiles_select_linked
  on public.student_profiles for select
  to authenticated
  using (public.is_active_link(profile_id, auth.uid()));

-- Professional-initiated: enter a student's email, creates a 'pending' row.
create or replace function public.request_student_link(p_student_email text)
returns public.student_professional_links
language plpgsql
security definer
set search_path = public
as $$
declare
  v_caller_role text;
  v_student public.profiles%rowtype;
  v_link public.student_professional_links%rowtype;
begin
  select role into v_caller_role from public.profiles where id = auth.uid();
  if v_caller_role is distinct from 'professional' then
    raise exception 'only professionals can request a student link';
  end if;

  select * into v_student from public.profiles
    where email = p_student_email and role = 'student';
  if not found then
    raise exception 'student_not_found';
  end if;

  if exists (
    select 1 from public.student_professional_links
    where student_id = v_student.id
      and professional_id = auth.uid()
      and status in ('pending', 'active')
  ) then
    raise exception 'already_linked';
  end if;

  insert into public.student_professional_links (student_id, professional_id, status, initiated_by)
  values (v_student.id, auth.uid(), 'pending', 'professional')
  returning * into v_link;

  return v_link;
end;
$$;

grant execute on function public.request_student_link(text) to authenticated;

-- Student-initiated: redeem a professional's invite code, creates an
-- 'active' row directly (possession of the code is treated as implicit
-- trainer consent).
create or replace function public.redeem_invite_code(p_code text)
returns public.student_professional_links
language plpgsql
security definer
set search_path = public
as $$
declare
  v_caller_role text;
  v_professional_id uuid;
  v_existing public.student_professional_links%rowtype;
  v_link public.student_professional_links%rowtype;
begin
  select role into v_caller_role from public.profiles where id = auth.uid();
  if v_caller_role is distinct from 'student' then
    raise exception 'only students can redeem an invite code';
  end if;

  select profile_id into v_professional_id
  from public.professional_profiles
  where invite_code = upper(p_code);
  if not found then
    raise exception 'invalid_code';
  end if;

  select * into v_existing from public.student_professional_links
    where student_id = auth.uid() and professional_id = v_professional_id
      and status in ('pending', 'active');

  if found then
    if v_existing.status = 'active' then
      raise exception 'already_linked';
    end if;

    update public.student_professional_links
    set status = 'active', responded_at = now()
    where id = v_existing.id
    returning * into v_link;

    return v_link;
  end if;

  insert into public.student_professional_links
    (student_id, professional_id, status, initiated_by, responded_at)
  values (auth.uid(), v_professional_id, 'active', 'student', now())
  returning * into v_link;

  return v_link;
end;
$$;

grant execute on function public.redeem_invite_code(text) to authenticated;
