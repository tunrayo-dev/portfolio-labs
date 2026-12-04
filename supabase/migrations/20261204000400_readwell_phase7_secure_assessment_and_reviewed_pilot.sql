-- ReadWell Phase 7: trusted assessment submission and reviewed pilot content.
revoke insert, update, delete on public.readwell_assessment_attempts from authenticated, anon;
grant select on public.readwell_assessment_attempts to authenticated;
grant all on public.readwell_assessment_attempts to service_role;
drop policy if exists "Learners create their own assessment attempts" on public.readwell_assessment_attempts;
drop policy if exists "Learners update their own assessment attempts" on public.readwell_assessment_attempts;
drop policy if exists "Learners delete their own assessment attempts" on public.readwell_assessment_attempts;
drop policy if exists "Learners read their own assessment attempts" on public.readwell_assessment_attempts;
create policy "Learners read their own assessment attempts"
  on public.readwell_assessment_attempts for select to authenticated
  using ((select auth.uid()) = user_id);
insert into public.readwell_content_sources
  (title,publisher,reuse_permission,attribution,metadata)
values
  ('Department of Statistics programme handbook (learner-provided copy)',
   'University of Lagos, Department of Statistics','review_required',
   'Source supplied by the learner; verify edition and reuse permissions before public distribution.',
   jsonb_build_object('source_type','user_provided_handbook','scope','B.Sc. Statistics 100 Level'))
on conflict do nothing;
with topic as (
  select id from public.curriculum_nodes where slug='unilag-sta111-topic-data-types-measurement' limit 1
), source as (
  select id from public.readwell_content_sources
  where title='Department of Statistics programme handbook (learner-provided copy)'
  order by created_at desc limit 1
)
insert into public.readwell_lessons
  (curriculum_node_id,title,summary,learning_objectives,estimated_minutes,content,status,source_ids,sort_order,metadata)
select topic.id,'Types, Sources and Collection of Statistical Data',
  'An introductory lesson draft based on the course-content outline in the supplied Statistics handbook.',
  array['Explain what statistical data represent','Distinguish common kinds and sources of data at an introductory level','Describe basic approaches to collecting data'],
  18,
  jsonb_build_object(
    'sections',jsonb_build_array(
      jsonb_build_object('heading','What is statistical data?','body','Statistical data are observations collected about units, people, events or objects so that a question can be studied systematically. Before analysing data, be clear about what is being observed and why.'),
      jsonb_build_object('heading','Types of data','body','Data may be described in different ways depending on the values recorded. Categorical data place observations into groups, while numerical data record counts or measurements. The correct description depends on the variable and the way it was measured.'),
      jsonb_build_object('heading','Sources and collection','body','Data may be collected directly for a particular investigation or obtained from an existing source. A collection plan should define the target population, the information needed and a consistent method for recording observations.'),
      jsonb_build_object('heading','Organising data','body','After collection, check entries for omissions and inconsistencies. Organise observations into a clear table or frequency distribution before choosing a suitable chart or summary.')
    ),
    'key_points',jsonb_build_array('Define the variable before collecting data.','Record observations consistently.','Check and organise data before summarising them.'),
    'source_note','Draft paraphrase aligned to the supplied handbook topic outline; departmental review required.'
  ),
  'review',
  case when source.id is null then '{}'::uuid[] else array[source.id] end,
  10,
  jsonb_build_object('pilot','UNILAG Statistics 100L','content_review','required','syllabus_verification','handbook_outline_used')
from topic cross join source
on conflict (curriculum_node_id,title,version) do update
set summary=excluded.summary,learning_objectives=excluded.learning_objectives,
    estimated_minutes=excluded.estimated_minutes,content=excluded.content,
    status='review',source_ids=excluded.source_ids,metadata=excluded.metadata,updated_at=now();
