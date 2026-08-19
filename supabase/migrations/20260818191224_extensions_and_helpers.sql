-- Extensions and shared helper functions used by every subsequent migration.

create extension if not exists pgcrypto with schema extensions;

-- Generic trigger function: keeps `updated_at` current on every UPDATE.
-- Attached per-table in each table's own migration.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

comment on function public.set_updated_at() is
  'BEFORE UPDATE trigger: stamps updated_at = now() on every row update.';
