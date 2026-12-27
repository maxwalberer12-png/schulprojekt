-- Cycle 2 DB Guardrails: Free-tier quota protection, search_path hardening & revision monotonicity
-- Safe to run after 20261222_worksheets_archive.sql

-- 1. Cap individual worksheet JSONB document size at 2 MB to protect Supabase 500 MB Free Tier
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'worksheets_document_max_bytes'
      and conrelid = 'public.worksheets'::regclass
  ) then
    alter table public.worksheets
      add constraint worksheets_document_max_bytes
      check (octet_length(document::text) <= 2097152);
  end if;
end $$;

-- 2. Harden guard trigger: fixed search_path, per-user row cap (150), monotonic revision
create or replace function public.worksheets_guard_owner_and_timestamp()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  existing_count integer;
begin
  if tg_op = 'INSERT' then
    select count(*) into existing_count
    from public.worksheets
    where owner_id = new.owner_id;

    if existing_count >= 150 then
      raise exception 'Maximal 150 gespeicherte Arbeitsblätter pro Konto erlaubt.'
        using errcode = 'check_violation';
    end if;

    new.created_at := now();
    new.updated_at := now();
    new.revision := greatest(1, coalesce(new.revision, 1));
    return new;
  end if;

  if new.owner_id is distinct from old.owner_id then
    raise exception 'owner_id cannot be changed'
      using errcode = 'check_violation';
  end if;

  if new.revision < old.revision then
    raise exception 'revision must be monotonic'
      using errcode = 'check_violation';
  end if;

  new.created_at := old.created_at;
  new.updated_at := now();
  return new;
end;
$$;
