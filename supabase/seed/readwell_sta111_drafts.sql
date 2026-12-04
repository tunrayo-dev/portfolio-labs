-- Idempotent draft content seed for the UNILAG Statistics 100L STA 111 pilot.
-- Source: learner-provided UNILAG Department of Statistics handbook, printed page 8.
-- Content is intentionally unpublished until departmental/academic review.
-- Questions are model practice questions, not official past questions.

insert into public.readwell_content_sources
  (title,publisher,licence_name,reuse_permission,attribution,checked_at,metadata)
select
  'Department of Statistics B.Sc. Statistics Handbook — 100 Level STA 111',
  'University of Lagos, Department of Statistics',
  'User-provided departmental handbook; reuse review required',
  'review_required',
  'Learner-provided source. Course contents and learning outcomes: printed page 8.',
  now(),
  jsonb_build_object('course_code','STA 111','academic_level','100L','source_type','user_uploaded_handbook','source_pages',jsonb_build_array(8),'verification_status','needs_academic_review')
where not exists (
  select 1 from public.readwell_content_sources
  where title='Department of Statistics B.Sc. Statistics Handbook — 100 Level STA 111'
);

with source_ref as (
  select id from public.readwell_content_sources
  where title='Department of Statistics B.Sc. Statistics Handbook — 100 Level STA 111'
  order by created_at limit 1
),
lesson_seed(slug,title,summary,minutes,objectives,content,sort_order,seed_key) as (
  values
  ('unilag-sta111-topic-statistical-thinking','Introduction to Descriptive Statistics','Understand the purpose of descriptive statistics and the role of data in a statistical investigation.',12,
   array['Explain the basic concept of descriptive statistics','Identify the role of data in describing a group or phenomenon'],
   jsonb_build_object('sections',jsonb_build_array(
    jsonb_build_object('heading','What is descriptive statistics?','body','Descriptive statistics is concerned with collecting, organising, summarising and presenting data so that the main features of the data can be understood. It helps turn a collection of observations into information that can be read and interpreted.'),
    jsonb_build_object('heading','The statistical process','body','A statistical investigation begins with a question. Data are obtained from suitable sources and collected using an appropriate method. The observations are then organised, presented and summarised. The summary should describe the data accurately rather than distort it.'),
    jsonb_build_object('heading','Why description matters','body','Tables, charts, frequency distributions and numerical measures help communicate patterns. The choice of presentation should match the type of data and the question being investigated.')
   )),10,'sta111-lesson-descriptive-statistics'),
  ('unilag-sta111-topic-data-types-measurement','Statistical Data: Types, Sources and Collection','Explore statistical data, common data types, sources and methods of collection.',15,
   array['Explain what statistical data represent','Distinguish broad types of data','Identify sources and methods of data collection'],
   jsonb_build_object('sections',jsonb_build_array(
    jsonb_build_object('heading','Statistical data','body','Statistical data are observations or recorded information collected for a defined purpose. Each observation should relate to the question being studied.'),
    jsonb_build_object('heading','Types of data','body','Data may be qualitative (describing categories or attributes) or quantitative (expressing numerical counts or measurements). Quantitative data may be discrete, when values are countable, or continuous, when values can take any value within a range.'),
    jsonb_build_object('heading','Sources and collection','body','Data may come from primary sources, where information is collected directly for the investigation, or secondary sources, where existing records or publications are used. Methods of collection should be suitable for the population and the study question.')
   )),20,'sta111-lesson-data-types-sources'),
  ('unilag-sta111-topic-organising-presenting-data','Organising and Presenting Data','Learn how tables, charts, graphs and frequency distributions make data easier to interpret.',18,
   array['Explain why data are organised before interpretation','Describe tables, charts and graphs','Explain frequency and cumulative frequency distributions'],
   jsonb_build_object('sections',jsonb_build_array(
    jsonb_build_object('heading','Preparing data','body','Raw observations are often difficult to understand. Organising data into meaningful categories or numerical groups makes patterns easier to see. Check entries for errors and use consistent labels and units.'),
    jsonb_build_object('heading','Tables and graphical presentation','body','A table arranges information in rows and columns. Charts and graphs provide visual summaries. Every presentation should have a clear title, labelled categories or axes, appropriate units and a scale that does not mislead.'),
    jsonb_build_object('heading','Frequency distributions','body','A frequency distribution records how often each value or class occurs. Cumulative frequency adds frequencies progressively up to a given value or class. These summaries help describe the distribution of observations.')
   )),30,'sta111-lesson-organising-presenting-data'),
  ('unilag-sta111-topic-descriptive-measures','Measures of Location, Partition and Dispersion','Understand how numerical summaries describe the centre, position and spread of a dataset.',20,
   array['Differentiate measures of location, partition and dispersion','Explain the purpose of measures of centre','Interpret a measure of spread in context'],
   jsonb_build_object('sections',jsonb_build_array(
    jsonb_build_object('heading','Measures of location','body','Measures of location describe where observations are centred or positioned. Common examples include the arithmetic mean, median and mode. Each summarises the data in a different way.'),
    jsonb_build_object('heading','Measures of partition','body','Partition measures divide ordered data into parts. Examples include quartiles, deciles and percentiles. They describe the position of observations within a distribution.'),
    jsonb_build_object('heading','Measures of dispersion','body','Measures of dispersion describe how spread out observations are. The range and other measures of spread help show whether values are clustered closely together or widely separated. A measure should be interpreted in the units and context of the data.')
   )),40,'sta111-lesson-location-partition-dispersion')
)
insert into public.readwell_lessons
 (curriculum_node_id,title,summary,learning_objectives,estimated_minutes,content,status,source_ids,sort_order,metadata)
select n.id,s.title,s.summary,s.objectives,s.minutes,s.content,'draft',array[(select id from source_ref)],s.sort_order,
 jsonb_build_object('seed_key',s.seed_key,'content_status','draft_for_academic_review','syllabus_source','STA 111 handbook printed page 8')
from lesson_seed s
join public.curriculum_nodes n on n.slug=s.slug
where not exists (select 1 from public.readwell_lessons l where l.metadata->>'seed_key'=s.seed_key);

with question_seed(slug,prompt,options,correct_option,explanation,difficulty,seed_key) as (
 values
 ('unilag-sta111-topic-statistical-thinking','Which statement best describes the main purpose of descriptive statistics?','[{"id":"A","label":"To organise, summarise and present observed data"},{"id":"B","label":"To replace data collection"},{"id":"C","label":"To guarantee that every sample is unbiased"},{"id":"D","label":"To prove that one event causes another"}]'::jsonb,'A','Descriptive statistics organises, summarises and presents data so its main features can be understood.','foundation','sta111-q-descriptive-purpose'),
 ('unilag-sta111-topic-statistical-thinking','Which sequence best represents a basic descriptive statistical investigation?','[{"id":"A","label":"Collect data, organise it, present it and interpret the summary"},{"id":"B","label":"Interpret first, then invent data"},{"id":"C","label":"Draw a chart before deciding what the data represent"},{"id":"D","label":"Remove observations until the result looks simple"}]'::jsonb,'A','A sound investigation begins with a question and suitable data, followed by organisation, presentation and interpretation.','easy','sta111-q-statistical-process'),
 ('unilag-sta111-topic-data-types-measurement','Which of the following is qualitative data?','[{"id":"A","label":"Students’ departments"},{"id":"B","label":"Students’ heights in centimetres"},{"id":"C","label":"Number of books borrowed"},{"id":"D","label":"Time spent studying in minutes"}]'::jsonb,'A','Department is a category or attribute, so it is qualitative. The other options are numerical measurements or counts.','foundation','sta111-q-qualitative-data'),
 ('unilag-sta111-topic-data-types-measurement','A researcher records the number of students present in each lecture. This variable is best described as:','[{"id":"A","label":"A discrete quantitative variable"},{"id":"B","label":"A continuous quantitative variable"},{"id":"C","label":"A qualitative variable"},{"id":"D","label":"A source of secondary data"}]'::jsonb,'A','A count takes whole-number values and is therefore discrete quantitative data.','easy','sta111-q-discrete-variable'),
 ('unilag-sta111-topic-organising-presenting-data','What does the frequency of a value indicate?','[{"id":"A","label":"How often the value occurs"},{"id":"B","label":"The largest value in the dataset"},{"id":"C","label":"The average of all values"},{"id":"D","label":"The unit used to measure the variable"}]'::jsonb,'A','Frequency is the number of times a value or class occurs in the data.','foundation','sta111-q-frequency-meaning'),
 ('unilag-sta111-topic-organising-presenting-data','What is cumulative frequency?','[{"id":"A","label":"The running total of frequencies up to a value or class"},{"id":"B","label":"The difference between the largest and smallest values"},{"id":"C","label":"The most common observation"},{"id":"D","label":"The number of variables in a study"}]'::jsonb,'A','Cumulative frequency is formed by adding frequencies progressively up to each value or class.','easy','sta111-q-cumulative-frequency'),
 ('unilag-sta111-topic-descriptive-measures','Which measure of location is the middle value when observations are arranged in order?','[{"id":"A","label":"Mean"},{"id":"B","label":"Median"},{"id":"C","label":"Range"},{"id":"D","label":"Variance"}]'::jsonb,'B','The median is the central observation in an ordered dataset, or the average of the two central observations when there is an even number of values.','foundation','sta111-q-median'),
 ('unilag-sta111-topic-descriptive-measures','Which measure describes the spread between the largest and smallest observations?','[{"id":"A","label":"Mode"},{"id":"B","label":"Median"},{"id":"C","label":"Range"},{"id":"D","label":"Percentile"}]'::jsonb,'C','The range is the largest observation minus the smallest observation and is a simple measure of dispersion.','easy','sta111-q-range')
),
inserted as (
 insert into public.readwell_assessment_items
 (curriculum_node_id,prompt,options,item_type,difficulty,marks,explanation,status,metadata)
 select n.id,s.prompt,s.options,'single_choice',s.difficulty,1,s.explanation,'draft',
  jsonb_build_object('seed_key',s.seed_key,'question_provenance','model_practice_question','content_status','draft_for_academic_review','syllabus_source','STA 111 handbook printed page 8')
 from question_seed s
 join public.curriculum_nodes n on n.slug=s.slug
 where not exists (select 1 from public.readwell_assessment_items q where q.metadata->>'seed_key'=s.seed_key)
 returning id
)
insert into readwell_private.assessment_keys(assessment_item_id,correct_option,marking_notes)
select q.id,
 case q.metadata->>'seed_key'
  when 'sta111-q-descriptive-purpose' then 'A'
  when 'sta111-q-statistical-process' then 'A'
  when 'sta111-q-qualitative-data' then 'A'
  when 'sta111-q-discrete-variable' then 'A'
  when 'sta111-q-frequency-meaning' then 'A'
  when 'sta111-q-cumulative-frequency' then 'A'
  when 'sta111-q-median' then 'B'
  when 'sta111-q-range' then 'C'
 end,
 q.explanation
from public.readwell_assessment_items q
where q.metadata->>'seed_key' in (
 'sta111-q-descriptive-purpose','sta111-q-statistical-process','sta111-q-qualitative-data',
 'sta111-q-discrete-variable','sta111-q-frequency-meaning','sta111-q-cumulative-frequency',
 'sta111-q-median','sta111-q-range'
)
on conflict (assessment_item_id) do nothing;
