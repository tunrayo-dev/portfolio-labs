-- ReadWell Phase 2 + 3: cloud learning workspace and document-aware AI.
-- Apply after migrations 00100 through 00400.
create table if not exists public.readwell_notes (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 title text not null check (char_length(title) between 1 and 160),
 subject text not null default '',
 body text not null default '',
 updated_at timestamptz not null default now()
);
create table if not exists public.readwell_flashcards (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 question text not null check (char_length(question) between 1 and 1000),
 answer text not null check (char_length(answer) between 1 and 3000),
 created_at timestamptz not null default now()
);
create table if not exists public.readwell_planner_tasks (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 title text not null check (char_length(title) between 1 and 180),
 kind text not null default 'Study',
 due_date date not null,
 due_time time,
 is_done boolean not null default false,
 updated_at timestamptz not null default now()
);
create table if not exists public.readwell_learning_progress (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 course_key text not null,
 lesson_key text not null,
 completed boolean not null default false,
 score numeric(5,2),
 updated_at timestamptz not null default now(),
 unique(user_id,course_key,lesson_key)
);
create table if not exists public.readwell_course_grades (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 course_code text not null,
 course_title text not null,
 credit_units integer not null check (credit_units between 1 and 12),
 grade_point numeric(3,2) not null check (grade_point between 0 and 5),
 semester text not null default 'Semester 1',
 created_at timestamptz not null default now()
);
alter table public.readwell_resources add column if not exists extracted_text text not null default '';
alter table public.readwell_resources add column if not exists original_mime_type text not null default '';
alter table public.readwell_resources add column if not exists updated_at timestamptz not null default now();
do $$
declare t text;
begin
 foreach t in array array['readwell_notes','readwell_flashcards','readwell_planner_tasks','readwell_learning_progress','readwell_course_grades'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('drop policy if exists %I on public.%I',t||' owner access',t);
  execute format('create policy %I on public.%I for all to authenticated using (auth.uid()=user_id) with check (auth.uid()=user_id)',t||' owner access',t);
  execute format('grant select,insert,update,delete on public.%I to authenticated',t);
 end loop;
end $$;
create index if not exists readwell_notes_user_updated on public.readwell_notes(user_id,updated_at desc);
create index if not exists readwell_cards_user_created on public.readwell_flashcards(user_id,created_at desc);
create index if not exists readwell_tasks_user_date on public.readwell_planner_tasks(user_id,due_date,due_time);
create index if not exists readwell_progress_user_course on public.readwell_learning_progress(user_id,course_key);
create index if not exists readwell_grades_user_semester on public.readwell_course_grades(user_id,semester);
update storage.buckets set allowed_mime_types=array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','text/csv','text/plain','text/markdown','application/x-ipynb+json','application/json','image/jpeg','image/png','image/webp'] where id='readwell-private';