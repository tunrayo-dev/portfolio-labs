-- ReadWell onboarding fields: apply this migration in the linked Supabase project.
alter table public.readwell_profiles
  add column if not exists class_name text not null default '',
  add column if not exists school_name text not null default '';
alter table public.readwell_profiles
  drop constraint if exists readwell_profiles_class_name_length,
  add constraint readwell_profiles_class_name_length check (char_length(class_name) <= 50),
  drop constraint if exists readwell_profiles_school_name_length,
  add constraint readwell_profiles_school_name_length check (char_length(school_name) <= 100);
