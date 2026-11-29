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

-- If you created the tables before accounts existed:
alter table applications add column if not exists user_id uuid references auth.users(id) on delete cascade;
create index if not exists applications_user on applications(user_id);

-- Keep updated_at current
create or replace function touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists applications_touch on applications;
create trigger applications_touch before update on applications for each row execute function touch_updated_at();

-- Lock the tables. The site's server functions (secret key) write everything.
-- A logged-in user may only read their own profile and applications.
alter table profiles        enable row level security;
alter table contact_messages enable row level security;
alter table applications    enable row level security;

drop policy if exists "own profile" on profiles;
create policy "own profile" on profiles for select to authenticated using ((select auth.uid()) = id);
drop policy if exists "own applications" on applications;
create policy "own applications" on applications for select to authenticated using ((select auth.uid()) = user_id);

-- Newer Supabase projects don't grant table access automatically.
-- The site's server (secret key = service_role) reads and writes everything;
-- logged-in users may only read their own rows (row level security above still applies).
grant usage on schema public to service_role, authenticated;
grant select, insert, update, delete on
  profiles, contact_messages, applications
  to service_role;
grant select on profiles, applications to authenticated;

-- Private file storage for uploaded documents: each user can only reach files in their own folder (<user id>/...)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('documents', 'documents', false, 10485760,
        array['application/pdf','image/jpeg','image/png','image/webp','image/heic','image/heif'])
on conflict (id) do nothing;

drop policy if exists "own documents read" on storage.objects;
create policy "own documents read" on storage.objects for select to authenticated
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "own documents upload" on storage.objects;
create policy "own documents upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "own documents replace" on storage.objects;
create policy "own documents replace" on storage.objects for update to authenticated
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists "own documents delete" on storage.objects;
create policy "own documents delete" on storage.objects for delete to authenticated
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Case-by-case pricing inputs and model predictions
alter table applications add column if not exists city text;
alter table applications add column if not exists tenancy_years numeric(5,2);
alter table applications add column if not exists predicted_refund_months numeric(5,2);
alter table applications add column if not exists predicted_deduction_share numeric(6,4);
alter table applications add column if not exists pricing jsonb;   -- internal risk details from the pricing model
alter table applications add column if not exists details jsonb;   -- answers from the application without their own column
alter table applications add column if not exists credit_pd numeric(6,4); -- credit scorecard: probability the tenant doesn't repay

-- A ready-made view for the presentation (after the new columns, which it uses)
drop view if exists case_overview;
create view case_overview with (security_invoker = true) as
select a.case_id, a.user_id, a.created_at, a.status, a.last_step,
       a.first_name || ' ' || a.last_name as tenant, a.city,
       a.old_deposit, a.new_deposit, a.guarantee, a.cash_topup, a.interest, a.bridge_fee,
       a.credit_pd, a.identity_status, a.bank_status, a.documents,
       a.old_landlord, a.old_landlord_status, a.new_landlord, a.new_landlord_status,
       a.submitted_at
from applications a
order by a.created_at desc;
grant select on case_overview to service_role, authenticated;
