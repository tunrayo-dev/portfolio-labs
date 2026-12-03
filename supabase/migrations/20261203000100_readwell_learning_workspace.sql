-- ReadWell learner profiles, subjects and private learning resources.
-- Apply in the Portfolio Labs Supabase project before enabling cloud profile/file features.
create table if not exists public.readwell_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Learner' check (char_length(display_name) <= 40),
  learning_level text not null default 'primary' check (learning_level in ('primary','secondary','university')),
  bio text not null default '' check (char_length(bio) <= 180),
  interests text not null default '' check (char_length(interests) <= 300),
  avatar_key text,
  updated_at timestamptz not null default now()
);
alter table public.readwell_profiles enable row level security;
drop policy if exists "ReadWell profile owner access" on public.readwell_profiles;
create policy "ReadWell profile owner access" on public.readwell_profiles
 for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on public.readwell_profiles to authenticated;

create table if not exists public.readwell_subjects (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 title text not null check (char_length(title) between 1 and 120),
 level text not null check (level in ('primary','secondary','university')),
 created_at timestamptz not null default now()
);
alter table public.readwell_subjects enable row level security;
drop policy if exists "ReadWell subject owner access" on public.readwell_subjects;
create policy "ReadWell subject owner access" on public.readwell_subjects
 for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on public.readwell_subjects to authenticated;

create table if not exists public.readwell_resources (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 subject_id uuid references public.readwell_subjects(id) on delete set null,
 file_name text not null check (char_length(file_name) <= 255),
 mime_type text not null,
 storage_path text not null unique,
 file_size bigint not null check (file_size between 1 and 12582912),
 created_at timestamptz not null default now()
);
alter table public.readwell_resources enable row level security;
drop policy if exists "ReadWell resource owner access" on public.readwell_resources;
create policy "ReadWell resource owner access" on public.readwell_resources
 for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on public.readwell_resources to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('readwell-private','readwell-private',false,12582912,
 array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document',
 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','text/csv','text/plain',
 'application/x-ipynb+json','image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=false, file_size_limit=12582912;

drop policy if exists "ReadWell users read own files" on storage.objects;
create policy "ReadWell users read own files" on storage.objects for select to authenticated
 using (bucket_id='readwell-private' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "ReadWell users upload own files" on storage.objects;
create policy "ReadWell users upload own files" on storage.objects for insert to authenticated
 with check (bucket_id='readwell-private' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "ReadWell users update own files" on storage.objects;
create policy "ReadWell users update own files" on storage.objects for update to authenticated
 using (bucket_id='readwell-private' and (storage.foldername(name))[1]=auth.uid()::text)
 with check (bucket_id='readwell-private' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "ReadWell users delete own files" on storage.objects;
create policy "ReadWell users delete own files" on storage.objects for delete to authenticated
 using (bucket_id='readwell-private' and (storage.foldername(name))[1]=auth.uid()::text);
