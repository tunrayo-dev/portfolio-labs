-- ReadWell Phase 6: topic, lesson, assessment and source foundations.
-- Learner-facing content is published only after academic/source review.
create schema if not exists readwell_private;
revoke all on schema readwell_private from public, anon, authenticated;
grant usage on schema readwell_private to service_role;

create table if not exists public.readwell_content_sources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  publisher text not null,
  source_url text,
  licence_name text,
  licence_url text,
  reuse_permission text not null default 'review_required'
    check (reuse_permission in ('open_reuse','link_only','permission_required','review_required')),
  attribution text,
  checked_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.readwell_content_sources enable row level security;
grant select on public.readwell_content_sources to anon, authenticated;
drop policy if exists "Verified source attribution is readable" on public.readwell_content_sources;
create policy "Verified source attribution is readable"
  on public.readwell_content_sources for select to anon, authenticated
  using (reuse_permission <> 'review_required');

create table if not exists public.readwell_lessons (
  id uuid primary key default gen_random_uuid(),
  curriculum_node_id uuid not null references public.curriculum_nodes(id) on delete cascade,
  title text not null,
  summary text not null default '',
  learning_objectives text[] not null default '{}',
  estimated_minutes integer not null default 15 check (estimated_minutes between 1 and 240),
  content jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft','review','published','archived')),
  source_ids uuid[] not null default '{}',
  version integer not null default 1 check (version > 0),
  sort_order integer not null default 0,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (curriculum_node_id, title, version)
);
create index if not exists readwell_lessons_node_status_idx
  on public.readwell_lessons (curriculum_node_id, status, sort_order);
alter table public.readwell_lessons enable row level security;
grant select on public.readwell_lessons to anon, authenticated;
drop policy if exists "Published lessons are readable" on public.readwell_lessons;
create policy "Published lessons are readable"
  on public.readwell_lessons for select to anon, authenticated
  using (status = 'published');

create table if not exists public.readwell_assessment_items (
  id uuid primary key default gen_random_uuid(),
  curriculum_node_id uuid not null references public.curriculum_nodes(id) on delete cascade,
  lesson_id uuid references public.readwell_lessons(id) on delete set null,
  prompt text not null,
  options jsonb not null default '[]'::jsonb,
  item_type text not null default 'single_choice'
    check (item_type in ('single_choice','multiple_choice','short_answer')),
  difficulty text not null default 'medium'
    check (difficulty in ('foundation','easy','medium','advanced')),
  marks numeric(6,2) not null default 1 check (marks > 0),
  explanation text,
  status text not null default 'draft' check (status in ('draft','review','published','archived')),
  source_ids uuid[] not null default '{}',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists readwell_assessment_node_status_idx
  on public.readwell_assessment_items (curriculum_node_id, status, difficulty);
alter table public.readwell_assessment_items enable row level security;
grant select on public.readwell_assessment_items to anon, authenticated;
drop policy if exists "Published assessment prompts are readable" on public.readwell_assessment_items;
create policy "Published assessment prompts are readable"
  on public.readwell_assessment_items for select to anon, authenticated
  using (status = 'published');

-- Correct answers are deliberately kept outside the exposed public schema.
create table if not exists readwell_private.assessment_keys (
  assessment_item_id uuid primary key references public.readwell_assessment_items(id) on delete cascade,
  correct_option text,
  accepted_answers text[] not null default '{}',
  marking_notes text,
  updated_at timestamptz not null default now()
);
alter table readwell_private.assessment_keys enable row level security;
revoke all on readwell_private.assessment_keys from public, anon, authenticated;
grant select, insert, update, delete on readwell_private.assessment_keys to service_role;

create table if not exists public.readwell_assessment_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  curriculum_node_id uuid not null references public.curriculum_nodes(id) on delete restrict,
  assessment_kind text not null default 'practice'
    check (assessment_kind in ('practice','topic_quiz','mock_exam')),
  responses jsonb not null default '[]'::jsonb,
  score numeric(7,2),
  max_score numeric(7,2),
  submitted_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists readwell_assessment_attempts_user_created_idx
  on public.readwell_assessment_attempts (user_id, created_at desc);
alter table public.readwell_assessment_attempts enable row level security;
grant select, insert, update, delete on public.readwell_assessment_attempts to authenticated;
drop policy if exists "Learners read their own assessment attempts" on public.readwell_assessment_attempts;
create policy "Learners read their own assessment attempts"
  on public.readwell_assessment_attempts for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "Learners create their own assessment attempts" on public.readwell_assessment_attempts;
create policy "Learners create their own assessment attempts"
  on public.readwell_assessment_attempts for insert to authenticated
  with check ((select auth.uid()) = user_id);
drop policy if exists "Learners update their own assessment attempts" on public.readwell_assessment_attempts;
create policy "Learners update their own assessment attempts"
  on public.readwell_assessment_attempts for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
drop policy if exists "Learners delete their own assessment attempts" on public.readwell_assessment_attempts;
create policy "Learners delete their own assessment attempts" on public.readwell_assessment_attempts for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Planning labels only; unpublished until verified against the official UNILAG course outline.
with topic(parent_slug, title, slug, sort_order) as (
  values
    ('unilag-statistics-100l-sta-111','Introduction to Statistical Thinking','unilag-sta111-topic-statistical-thinking',10),
    ('unilag-statistics-100l-sta-111','Data Types and Measurement','unilag-sta111-topic-data-types-measurement',20),
    ('unilag-statistics-100l-sta-111','Organising and Presenting Data','unilag-sta111-topic-organising-presenting-data',30),
    ('unilag-statistics-100l-sta-111','Descriptive Measures','unilag-sta111-topic-descriptive-measures',40)
),
resolved as (
  select c.id as parent_id, t.*
  from topic t join public.curriculum_nodes c on c.slug=t.parent_slug
)
insert into public.curriculum_nodes
  (parent_id, level, node_type, title, slug, exam_boards, sort_order, metadata, is_published)
select parent_id, 'university', 'topic', title, slug, '{}'::text[], sort_order,
  jsonb_build_object('status','draft','syllabus_verification','required','pilot','UNILAG Statistics 100L'),
  false
from resolved
on conflict (slug) do update set
  parent_id=excluded.parent_id, title=excluded.title, sort_order=excluded.sort_order,
  metadata=public.curriculum_nodes.metadata || excluded.metadata,
  is_published=false, updated_at=now();
