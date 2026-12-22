-- Supabase Cloud-Archiv fuer Arbeitsblaetter ("Meine Arbeitsblaetter")
-- Besitzergetrennte Speicherung per Row Level Security (auth.uid() = owner_id),
-- optimistische Revisionen und serverseitige Feldgrenzen.

create table if not exists public.worksheets (
  id uuid primary key,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 160),
  subject text not null default '' check (char_length(subject) <= 80),
  grade text not null default '' check (char_length(grade) <= 40),
  topic text not null default '' check (char_length(topic) <= 160),
  folder text not null default '' check (char_length(folder) <= 80),
  page_count integer not null default 1 check (page_count between 1 and 200),
  schema_version integer not null default 1 check (schema_version >= 1),
  document jsonb not null,
  revision integer not null default 1 check (revision >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_worksheets_owner_updated
  on public.worksheets (owner_id, updated_at desc);

create index if not exists idx_worksheets_owner_folder
  on public.worksheets (owner_id, folder, updated_at desc);

create or replace function public.worksheets_guard_owner_and_timestamp()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'UPDATE' then
    if new.owner_id is distinct from old.owner_id then
      raise exception 'owner_id cannot be changed';
    end if;
    new.created_at := old.created_at;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_worksheets_guard_owner_and_timestamp on public.worksheets;
create trigger trg_worksheets_guard_owner_and_timestamp
  before insert or update on public.worksheets
  for each row
  execute function public.worksheets_guard_owner_and_timestamp();

alter table public.worksheets enable row level security;

revoke all on public.worksheets from anon, public;
grant select, insert, update, delete on public.worksheets to authenticated;

drop policy if exists "worksheets_select_own" on public.worksheets;
create policy "worksheets_select_own"
  on public.worksheets
  for select
  to authenticated
  using (auth.uid() = owner_id);

drop policy if exists "worksheets_insert_own" on public.worksheets;
create policy "worksheets_insert_own"
  on public.worksheets
  for insert
  to authenticated
  with check (auth.uid() = owner_id);

drop policy if exists "worksheets_update_own" on public.worksheets;
create policy "worksheets_update_own"
  on public.worksheets
  for update
  to authenticated
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "worksheets_delete_own" on public.worksheets;
create policy "worksheets_delete_own"
  on public.worksheets
  for delete
  to authenticated
  using (auth.uid() = owner_id);
