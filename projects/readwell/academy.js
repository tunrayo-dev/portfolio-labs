(() => {
  'use strict';
  const client = () => window.portfolioSupabase;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const main = () => document.querySelector('#main');
  let busy = false;

  function mountEntry() {
    const root = main();
    if (!root || !root.querySelector('#courseGrid') || root.querySelector('[data-rw-academy-entry]')) return;
    const panel = document.createElement('section');
    panel.className = 'panel';
    panel.dataset.rwAcademyEntry = 'true';
    panel.style.marginTop = '18px';
    panel.innerHTML = '<span class="eyebrow">READWELL LEARNING ENGINE</span><h3>Structured lessons & CBT practice</h3><p>Open reviewed course topics, study lesson material and practise with marked assessments. Question answers stay hidden until you submit.</p><button class="primary" type="button" data-rw-open>Open learning workspace →</button><small class="hint" style="display:block;margin-top:8px">Only published, reviewed content appears here.</small>';
    root.querySelector('#courseGrid').insertAdjacentElement('afterend', panel);
  }

  function modal() {
    let el = document.querySelector('#rwAcademyModal');
    if (!el) {
      el = document.createElement('div');
      el.id = 'rwAcademyModal';
      el.className = 'tour-screen';
      el.style.zIndex = '10000';
      el.innerHTML = '<section class="panel course-modal" role="dialog" aria-modal="true" aria-labelledby="rwAcademyTitle"><div class="toolbar"><span class="eyebrow">READWELL ACADEMY</span><button class="secondary" type="button" data-rw-close>Close</button></div><div id="rwAcademyBody"></div></section>';
      document.body.append(el);
      el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-rw-close]')) el.hidden = true; });
    }
    el.hidden = false;
    return el.querySelector('#rwAcademyBody');
  }

  const loading = text => '<p class="notice">' + esc(text) + '</p>';
  async function openWorkspace() {
    const body = modal();
    body.innerHTML = loading('Loading your courses…');
    const sb = client();
    if (!sb) { body.innerHTML = loading('Secure learning service is unavailable. Refresh the page and try again.'); return; }
    const { data: { user }, error: authError } = await sb.auth.getUser();
    if (authError || !user) { body.innerHTML = loading('Please sign in again to open your learning workspace.'); return; }
    const { data: profile, error: profileError } = await sb.from('readwell_profiles').select('active_curriculum_node_id,learning_level,school_name,department').eq('user_id', user.id).maybeSingle();
    if (profileError) { body.innerHTML = loading('Could not load your academic profile: ' + profileError.message); return; }
    if (!profile?.active_curriculum_node_id) { body.innerHTML = loading('Choose your class or university department in your profile first.'); return; }
    const { data: courses, error } = await sb.from('curriculum_nodes').select('id,code,title,metadata').eq('parent_id', profile.active_curriculum_node_id).eq('is_published', true).in('node_type', ['course','subject']).order('sort_order');
    if (error) { body.innerHTML = loading('Could not load your course list: ' + error.message); return; }
    let visibleCourses = courses || [];
    if (/university of lagos|unilag/i.test(profile.school_name || '') && /statistics/i.test(profile.department || '')) {
      const officialPilot = visibleCourses.filter(c => /university of lagos/i.test(c.metadata?.institution || '') && (!c.metadata?.programme || /statistics/i.test(c.metadata.programme)));
      if (officialPilot.length) visibleCourses = officialPilot;
    }
    if (!visibleCourses.length) { body.innerHTML = loading('No published courses are mapped to this learning path yet.'); return; }
    body.innerHTML = '<h2 id="rwAcademyTitle">Your courses</h2><p>Choose a course to see its published topics and learning materials.</p><div class="lesson-list">' + visibleCourses.map(c => '<button class="lesson-row" type="button" data-rw-course="' + c.id + '"><span class="lesson-number">▤</span><span><b>' + esc(c.code ? c.code + ' · ' + c.title : c.title) + '</b><small>Open topics, lessons and available practice</small></span><span>→</span></button>').join('') + '</div>';
    body.querySelectorAll('[data-rw-course]').forEach(button => button.addEventListener('click', () => openCourse(button.dataset.rwCourse, courses.find(c => c.id === button.dataset.rwCourse))));
  }

  async function openCourse(courseId, course) {
    const body = modal();
    body.innerHTML = loading('Loading published topics…');
    const sb = client();
    const { data: topics, error } = await sb.from('curriculum_nodes').select('id,title,code,metadata').eq('parent_id', courseId).eq('node_type','topic').eq('is_published',true).order('sort_order');
    if (error) { body.innerHTML = loading('Could not load topics: ' + error.message); return; }
    const label = course?.code ? course.code + ' · ' + course.title : course?.title || 'Course';
    if (!topics?.length) {
      body.innerHTML = '<button class="secondary" data-rw-back>← Courses</button><h2 id="rwAcademyTitle">' + esc(label) + '</h2>' + loading('Course topics are not published yet. ReadWell only displays lessons after academic and source review.') ;
      body.querySelector('[data-rw-back]').onclick = openWorkspace;
      return;
    }
    body.innerHTML = '<button class="secondary" data-rw-back>← Courses</button><h2 id="rwAcademyTitle">' + esc(label) + '</h2><div class="lesson-list">' + topics.map(t => '<article class="lesson-row"><span class="lesson-number">T</span><span><b>' + esc(t.title) + '</b><small>Reviewed lessons and topic practice</small></span><span><button class="secondary" type="button" data-rw-topic="' + t.id + '">Open →</button></span></article>').join('') + '</div>';
    body.querySelector('[data-rw-back]').onclick = openWorkspace;
    body.querySelectorAll('[data-rw-topic]').forEach(button => button.addEventListener('click', () => openTopic(button.dataset.rwTopic, topics.find(t => t.id === button.dataset.rwTopic), courseId, course)));
  }

  async function openTopic(topicId, topic, courseId, course) {
    const body = modal();
    body.innerHTML = loading('Loading lessons and practice…');
    const sb = client();
    const [lessonResult, questionResult] = await Promise.all([
      sb.from('readwell_lessons').select('id,title,summary,learning_objectives,estimated_minutes,content').eq('curriculum_node_id', topicId).eq('status','published').order('sort_order'),
      sb.from('readwell_assessment_items').select('id,prompt,options,item_type,difficulty,marks').eq('curriculum_node_id', topicId).eq('status','published')
    ]);
    if (lessonResult.error || questionResult.error) { body.innerHTML = loading('Could not load topic content. Please try again.'); return; }
    const lessons = lessonResult.data || [], questions = questionResult.data || [];
    body.innerHTML = '<button class="secondary" data-rw-back>← Topics</button><h2 id="rwAcademyTitle">' + esc(topic.title) + '</h2><p>' + esc(topic.metadata?.description || 'Study the reviewed lesson, then test your understanding.') + '</p>' +
      (lessons.length ? '<div class="lesson-list">' + lessons.map(l => '<button class="lesson-row" data-rw-lesson="' + l.id + '"><span class="lesson-number">L</span><span><b>' + esc(l.title) + '</b><small>' + esc(l.summary || (l.estimated_minutes + ' minutes')) + '</small></span><span>→</span></button>').join('') + '</div>' : loading('No published lessons are available for this topic yet.')) +
      (questions.length ? '<section class="panel"><h3>Practice</h3><p>' + questions.length + ' published question(s) available.</p><button class="primary" data-rw-practice>Start practice →</button></section>' : loading('No published practice questions are available yet.'));
    body.querySelector('[data-rw-back]').onclick = () => openCourse(courseId, course);
    body.querySelectorAll('[data-rw-lesson]').forEach(button => button.onclick = () => openLesson(button.dataset.rwLesson, lessons.find(l => l.id === button.dataset.rwLesson), topic, courseId, course));
    const practice = body.querySelector('[data-rw-practice]');
    if (practice) practice.onclick = () => startPractice(topicId, topic, questions, courseId, course);
  }

  function contentText(content) {
    if (typeof content === 'string') return content;
    if (!content || typeof content !== 'object') return '';
    if (typeof content.body === 'string') return content.body;
    if (Array.isArray(content.blocks)) return content.blocks.map(b => typeof b === 'string' ? b : [b.heading, b.text, b.body].filter(Boolean).join('\n')).join('\n\n');
    if (Array.isArray(content.sections)) return content.sections.map(s => [s.heading, s.body || s.text].filter(Boolean).join('\n')).join('\n\n');
    return '';
  }

  function openLesson(lessonId, lesson, topic, courseId, course) {
    const body = modal();
    const text = contentText(lesson.content);
    body.innerHTML = '<button class="secondary" data-rw-back>← Topic</button><span class="eyebrow">' + esc(topic.title) + ' · ' + esc(lesson.estimated_minutes) + ' MIN</span><h2 id="rwAcademyTitle">' + esc(lesson.title) + '</h2><p>' + esc(lesson.summary) + '</p>' +
      (lesson.learning_objectives?.length ? '<h3>By the end, you should be able to</h3><ul>' + lesson.learning_objectives.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '') +
      '<article class="panel lesson-copy" style="white-space:pre-wrap">' + esc(text || 'This lesson has no readable body yet. Contact your course administrator.') + '</article>';
    body.querySelector('[data-rw-back]').onclick = () => openTopic(topic.id, topic, courseId, course);
  }

  async function startPractice(topicId, topic, questions, courseId, course) {
    const body = modal();
    const selected = questions.slice(0, 20);
    let index = 0;
    const answers = new Map();
    function paint() {
      const q = selected[index];
      const options = Array.isArray(q.options) ? q.options : [];
      body.innerHTML = '<div class="toolbar"><button class="secondary" data-rw-back>← Topic</button><span class="eyebrow">QUESTION ' + (index + 1) + ' / ' + selected.length + '</span></div><div class="progress"><span style="width:' + ((index + 1) / selected.length * 100) + '%"></span></div><h2 id="rwAcademyTitle">' + esc(topic.title) + '</h2><p class="lesson-copy">' + esc(q.prompt) + '</p><div class="lesson-check">' + options.map((o,i) => { const value = typeof o === 'string' ? o : String(o.id ?? o.value ?? o.key ?? i); const label = typeof o === 'string' ? o : String(o.label ?? o.text ?? o.value ?? value); return '<label class="lesson-answer"><input type="radio" name="rwAnswer" value="' + esc(value) + '" ' + (answers.get(q.id) === value ? 'checked' : '') + '> ' + esc(label) + '</label>'; }).join('') + '</div><div class="toolbar"><button class="secondary" data-rw-prev ' + (index===0?'disabled':'') + '>Previous</button><span style="flex:1"></span><button class="primary" data-rw-next>' + (index===selected.length-1?'Submit for marking':'Next →') + '</button></div>';
      body.querySelector('[data-rw-back]').onclick = () => openTopic(topicId, topic, courseId, course);
      body.querySelector('[data-rw-prev]').onclick = () => { capture(); index=Math.max(0,index-1); paint(); };
      body.querySelector('[data-rw-next]').onclick = () => { capture(); if(index<selected.length-1){index++;paint()} else submit(); };
    }
    function capture() { const chosen = body.querySelector('input[name="rwAnswer"]:checked'); if(chosen) answers.set(selected[index].id, chosen.value); }
    async function submit() {
      const missing = selected.filter(q => !answers.has(q.id)).length;
      if (missing && !window.confirm('You have ' + missing + ' unanswered question(s). Submit anyway?')) return;
      const button = body.querySelector('[data-rw-next]'); if(button){button.disabled=true;button.textContent='Marking…';}
      const responses = selected.map(q => ({item_id:q.id, answer:answers.get(q.id) || ' '}));
      const { data, error } = await client().functions.invoke('readwell-assess',{body:{curriculum_node_id:topicId,assessment_kind:'practice',responses}});
      if(error || data?.error){body.innerHTML = loading('Could not mark this attempt: ' + (data?.error || error?.message || 'Unknown error'));return;}
      body.innerHTML = '<span class="eyebrow">PRACTICE COMPLETE</span><h2 id="rwAcademyTitle">' + data.percentage + '%</h2><p>You scored ' + data.attempt.score + ' out of ' + data.attempt.max_score + '.</p><div class="lesson-list">' + data.review.map((f,i) => '<article class="panel"><b>' + (i+1) + '. ' + esc(f.is_correct ? 'Correct' : 'Review this answer') + '</b><p>' + esc(f.prompt) + '</p><p><b>Correct answer:</b> ' + esc(f.correct_answer) + '</p><p>' + esc(f.explanation) + '</p></article>').join('') + '</div><button class="primary" data-rw-back>Back to topic</button>';
      body.querySelector('[data-rw-back]').onclick = () => openTopic(topicId, topic, courseId, course);
    }
    paint();
  }

  document.addEventListener('click', e => {
    const open = e.target.closest('[data-rw-open]');
    if (open) openWorkspace();
  });
  const observer = new MutationObserver(() => { if (!busy) { busy = true; requestAnimationFrame(() => { mountEntry(); busy = false; }); } });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountEntry); else mountEntry();
})();