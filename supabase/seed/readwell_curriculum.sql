-- ReadWell curriculum seed: institution-specific pilot offerings.
-- Apply after migrations 20261203000100 through 20261204000100.
-- The main Primary/JSS/SSS/faculty/department/course catalogue is already seeded in
-- public.curriculum_nodes. This script safely upserts the UNILAG Statistics 100L pilot.
-- Verify course codes and titles against current official institutional registration data
-- before treating this pilot list as an authoritative programme syllabus.

with offering(parent_slug, slug, code, title, sort_order, metadata) as (
  values
    ('university-sciences-statistics','unilag-statistics-100l-sta-111','STA 111','Introduction to Statistics',10,'{"institution":"University of Lagos","programme":"Statistics","study_level":"100L","pilot_mapping":true,"verification":"confirm_against_current_official_course_registration"}'::jsonb),
    ('university-sciences-statistics','unilag-statistics-100l-mth-101','MTH 101','General Mathematics I',20,'{"institution":"University of Lagos","programme":"Statistics","study_level":"100L","pilot_mapping":true,"verification":"confirm_against_current_official_course_registration"}'::jsonb),
    ('university-sciences-statistics','unilag-statistics-100l-phy-cm-101','PHY-CM 101','General Physics I',30,'{"institution":"University of Lagos","programme":"Statistics","study_level":"100L","pilot_mapping":true,"verification":"confirm_against_current_official_course_registration"}'::jsonb),
    ('university-sciences-statistics','unilag-statistics-100l-chm-cm-101','CHM-CM 101','General Chemistry I',40,'{"institution":"University of Lagos","programme":"Statistics","study_level":"100L","pilot_mapping":true,"verification":"confirm_against_current_official_course_registration"}'::jsonb),
    ('university-sciences-statistics','unilag-statistics-100l-bio-101','BIO 101','General Biology I',50,'{"institution":"University of Lagos","programme":"Statistics","study_level":"100L","pilot_mapping":true,"verification":"confirm_against_current_official_course_registration"}'::jsonb),
    ('university-sciences-statistics','unilag-statistics-100l-cos-101','COS 101','Introduction to Computer Science',60,'{"institution":"University of Lagos","programme":"Statistics","study_level":"100L","pilot_mapping":true,"verification":"confirm_against_current_official_course_registration"}'::jsonb),
    ('university-sciences-statistics','unilag-statistics-100l-gst-111','GST 111','Use of English I',70,'{"institution":"University of Lagos","programme":"Statistics","study_level":"100L","shared_course":true,"pilot_mapping":true,"verification":"confirm_against_current_official_course_registration"}'::jsonb),
    ('university-sciences-statistics','unilag-statistics-100l-lag-fre-135','LAG-FRE 135','French Language',80,'{"institution":"University of Lagos","programme":"Statistics","study_level":"100L","pilot_mapping":true,"verification":"confirm_against_current_official_course_registration"}'::jsonb)
),
resolved as (
  select p.id parent_id, o.* from offering o
  join public.curriculum_nodes p on p.slug=o.parent_slug
)
insert into public.curriculum_nodes(parent_id,level,node_type,code,title,slug,exam_boards,sort_order,metadata,is_published)
select parent_id,'university','course',code,title,slug,'{}'::text[],sort_order,metadata,true from resolved
on conflict(slug) do update set
 parent_id=excluded.parent_id,code=excluded.code,title=excluded.title,
 sort_order=excluded.sort_order,metadata=public.curriculum_nodes.metadata || excluded.metadata,
 is_published=true,updated_at=now();
