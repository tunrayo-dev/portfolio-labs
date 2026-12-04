-- ReadWell unified curriculum foundation: strengthen query paths and add the UNILAG Statistics 100L pilot offering.
-- The shared curriculum tree already contains 428 published nodes across Primary, Secondary and University.
-- This migration extends it idempotently; it does not replace existing learner profiles or curriculum records.

create index if not exists curriculum_nodes_metadata_gin_idx
  on public.curriculum_nodes using gin (metadata);
create index if not exists curriculum_nodes_level_parent_type_idx
  on public.curriculum_nodes (level, parent_id, node_type, sort_order);
create index if not exists readwell_profiles_active_curriculum_node_idx
  on public.readwell_profiles (active_curriculum_node_id)
  where active_curriculum_node_id is not null;

grant select on public.curriculum_nodes to anon, authenticated;

-- Add institution-specific course offerings as children of the Statistics department.
-- Codes/titles are a pilot mapping and should be reconciled against the student's current
-- official UNILAG registration slip before being presented as an authoritative syllabus.
with offering(parent_slug, slug, code, title, sort_order, metadata) as (
  values
    ('university-sciences-statistics','unilag-statistics-100l-sta-111','STA 111','Introduction to Statistics',10,
      '{"institution":"University of Lagos","programme":"Statistics","study_level":"100L","pilot_mapping":true,"verification":"confirm_against_current_official_course_registration"}'::jsonb),
    ('university-sciences-statistics','unilag-statistics-100l-mth-101','MTH 101','General Mathematics I',20,
      '{"institution":"University of Lagos","programme":"Statistics","study_level":"100L","pilot_mapping":true,"verification":"confirm_against_current_official_course_registration"}'::jsonb),
    ('university-sciences-statistics','unilag-statistics-100l-phy-cm-101','PHY-CM 101','General Physics I',30,
      '{"institution":"University of Lagos","programme":"Statistics","study_level":"100L","pilot_mapping":true,"verification":"confirm_against_current_official_course_registration"}'::jsonb),
    ('university-sciences-statistics','unilag-statistics-100l-chm-cm-101','CHM-CM 101','General Chemistry I',40,
      '{"institution":"University of Lagos","programme":"Statistics","study_level":"100L","pilot_mapping":true,"verification":"confirm_against_current_official_course_registration"}'::jsonb),
    ('university-sciences-statistics','unilag-statistics-100l-bio-101','BIO 101','General Biology I',50,
      '{"institution":"University of Lagos","programme":"Statistics","study_level":"100L","pilot_mapping":true,"verification":"confirm_against_current_official_course_registration"}'::jsonb),
    ('university-sciences-statistics','unilag-statistics-100l-cos-101','COS 101','Introduction to Computer Science',60,
      '{"institution":"University of Lagos","programme":"Statistics","study_level":"100L","pilot_mapping":true,"verification":"confirm_against_current_official_course_registration"}'::jsonb),
    ('university-sciences-statistics','unilag-statistics-100l-gst-111','GST 111','Use of English I',70,
      '{"institution":"University of Lagos","programme":"Statistics","study_level":"100L","shared_course":true,"pilot_mapping":true,"verification":"confirm_against_current_official_course_registration"}'::jsonb),
    ('university-sciences-statistics','unilag-statistics-100l-lag-fre-135','LAG-FRE 135','French Language',80,
      '{"institution":"University of Lagos","programme":"Statistics","study_level":"100L","pilot_mapping":true,"verification":"confirm_against_current_official_course_registration"}'::jsonb)
),
resolved as (
  select p.id as parent_id, o.*
  from offering o
  join public.curriculum_nodes p on p.slug=o.parent_slug
  where p.node_type='department' and p.level='university'
)
insert into public.curriculum_nodes
  (parent_id, level, node_type, code, title, slug, exam_boards, sort_order, metadata, is_published)
select parent_id, 'university', 'course', code, title, slug, '{}'::text[], sort_order, metadata, true
from resolved
on conflict (slug) do update set
  parent_id=excluded.parent_id,
  level=excluded.level,
  node_type=excluded.node_type,
  code=excluded.code,
  title=excluded.title,
  exam_boards=excluded.exam_boards,
  sort_order=excluded.sort_order,
  metadata=public.curriculum_nodes.metadata || excluded.metadata,
  is_published=true,
  updated_at=now();

-- A published curriculum is globally readable; learner-specific writes remain unavailable.
alter table public.curriculum_nodes enable row level security;
