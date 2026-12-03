-- Allow the independent learner pathway already supported by ReadWell onboarding.
alter table public.readwell_profiles
  drop constraint if exists readwell_profiles_learning_level_check;
alter table public.readwell_profiles
  add constraint readwell_profiles_learning_level_check
  check (learning_level in ('primary','secondary','university','independent'));
