-- ReadWell school directory and learner profile expansion.
-- Apply after 20261203000100 and 20261203000200.
alter table public.readwell_profiles
  add column if not exists country text not null default 'Nigeria',
  add column if not exists track text not null default '',
  add column if not exists faculty text not null default '',
  add column if not exists department text not null default '',
  add column if not exists theme_preference text not null default 'dark',
  add column if not exists learner_type text not null default 'school',
  add column if not exists school_id uuid;

alter table public.readwell_profiles
  drop constraint if exists readwell_profiles_theme_preference_check,
  add constraint readwell_profiles_theme_preference_check check (theme_preference in ('dark','light','system')),
  drop constraint if exists readwell_profiles_learner_type_check,
  add constraint readwell_profiles_learner_type_check check (learner_type in ('school','independent'));

create table if not exists public.readwell_schools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  country text not null default 'Nigeria',
  school_type text not null check (school_type in ('primary','secondary','university','mixed')),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  website text,
  logo_url text,
  created_at timestamptz not null default now(),
  unique (name,country)
);
alter table public.readwell_schools enable row level security;
drop policy if exists "ReadWell learners view approved schools" on public.readwell_schools;
create policy "ReadWell learners view approved schools" on public.readwell_schools
  for select to authenticated using (status='approved');

create table if not exists public.readwell_school_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  school_name text not null check (char_length(school_name) between 2 and 160),
  country text not null default 'Nigeria',
  education_level text not null check (education_level in ('primary','secondary','university')),
  notes text not null default '',
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
alter table public.readwell_school_requests enable row level security;
drop policy if exists "ReadWell users submit school requests" on public.readwell_school_requests;
create policy "ReadWell users submit school requests" on public.readwell_school_requests
  for insert to authenticated with check (auth.uid()=user_id);
drop policy if exists "ReadWell users view own school requests" on public.readwell_school_requests;
create policy "ReadWell users view own school requests" on public.readwell_school_requests
  for select to authenticated using (auth.uid()=user_id);
grant select on public.readwell_schools to authenticated;
grant select,insert on public.readwell_school_requests to authenticated;
grant update on public.readwell_profiles to authenticated;
