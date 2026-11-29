-- Bridge prototype database. Paste into Supabase: SQL Editor → New query → Run.
-- Safe to run again: it only creates what's missing.

-- One profile per account, created automatically when someone signs up (Supabase Auth → auth.users)
create table if not exists profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  created_at  timestamptz not null default now(),
  email       text,
  first_name  text,
  last_name   text
);

create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, first_name, last_name)
  values (new.id, new.email, new.raw_user_meta_data->>'first_name', new.raw_user_meta_data->>'last_name')
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

create table if not exists waitlist (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  email         text not null,
  deposit_held  text,
  could_pay     text,
  role          text,
  consent       boolean not null default false
);

create table if not exists contact_messages (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text not null,
  email       text not null,
  topic       text,
  message     text not null,
  consent     boolean not null default false
);

create table if not exists applications (
  case_id                  text primary key,
  user_id                  uuid not null references auth.users(id) on delete cascade,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now(),
  status                   text not null default 'in_progress',   -- in_progress | submitted
  last_step                int,
  -- about you
  first_name               text,
  last_name                text,
  email                    text,
  phone                    text,
  birth_date               date,
  current_address          text,
  -- the move
  old_deposit              int,
  new_deposit              int,
  move_out                 date,
  move_in                  date,
  old_landlord             text,
  old_landlord_email       text,
  new_landlord             text,
  new_landlord_email       text,
  new_address              text,
  new_landlord_wants_cash  boolean default false,
  -- checks
  identity_status          text,
  bank_status              text,
  documents                text,
  -- landlord agreements
  old_landlord_status      text default 'not_sent',               -- not_sent | sent | signed
  old_landlord_signed_name text,
  old_landlord_signed_at   timestamptz,
  new_landlord_status      text default 'not_sent',
  new_landlord_signed_name text,
  new_landlord_signed_at   timestamptz,
  -- offer and signature
  guarantee                int,
  cash_topup               int,
  interest                 numeric(10,2),
  bridge_fee               numeric(10,2),
  consent_terms            boolean,
  consent_assignment       boolean,
  signature                text,
  submitted_at             timestamptz
);

create table if not exists document_checks (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  case_id        text references applications(case_id) on delete cascade,
  kind           text not null,           -- old_lease | new_lease | deposit_proof | notice | photos
  status         text not null,           -- ok | review | wrong
  document_type  text,
  room           text,
  condition      text,
  summary        text,
  checks         jsonb,
  extracted      jsonb
);

create index if not exists document_checks_case on document_checks(case_id);
-- If you created the tables before accounts existed:
alter table applications add column if not exists user_id uuid references auth.users(id) on delete cascade;
create index if not exists applications_user on applications(user_id);

-- Keep updated_at current
create or replace function touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists applications_touch on applications;
create trigger applications_touch before update on applications for each row execute function touch_updated_at();

-- Lock the tables. The site's server functions (secret key) write everything.
-- A logged-in user may only read their own profile, applications and document checks.
alter table profiles        enable row level security;
alter table waitlist        enable row level security;
alter table contact_messages enable row level security;
alter table applications    enable row level security;
alter table document_checks enable row level security;

drop policy if exists "own profile" on profiles;
create policy "own profile" on profiles for select to authenticated using ((select auth.uid()) = id);
drop policy if exists "own applications" on applications;
create policy "own applications" on applications for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "own document checks" on document_checks;
create policy "own document checks" on document_checks for select to authenticated
  using (exists (select 1 from applications a where a.case_id = document_checks.case_id and a.user_id = (select auth.uid())));

-- A ready-made view for the presentation
create or replace view case_overview with (security_invoker = true) as
select a.case_id, a.user_id, a.created_at, a.status, a.last_step,
       a.first_name || ' ' || a.last_name as tenant,
       a.old_deposit, a.new_deposit, a.guarantee, a.cash_topup, a.interest,
       a.old_landlord, a.old_landlord_status, a.new_landlord, a.new_landlord_status,
       (select count(*) from document_checks d where d.case_id = a.case_id and d.status = 'ok')     as docs_ok,
       (select count(*) from document_checks d where d.case_id = a.case_id and d.status <> 'ok')    as docs_flagged,
       a.submitted_at
from applications a
order by a.created_at desc;

-- Newer Supabase projects don't grant table access automatically.
-- The site's server (secret key = service_role) reads and writes everything;
-- logged-in users may only read their own rows (row level security above still applies).
grant usage on schema public to service_role, authenticated;
grant select, insert, update, delete on
  profiles, waitlist, contact_messages, applications, document_checks
  to service_role;
grant select on case_overview to service_role;
grant select on profiles, applications, document_checks, case_overview to authenticated;
