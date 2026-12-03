# READWELL — THE COMPLETE PRODUCT BLUEPRINT
**Canonical product specification · ReadWell Bible**  
**One line:** Learn, Understand, Practise, Revise, Organise — all in one app, built for Africa.  
**Tagline:** Learn. Grow. Excel.  
**Mascot:** Welly the Owl — appears for streaks, success, and AI answers.

> This document is the canonical product source of truth. Treat features as requirements unless explicitly marked as future-phase work. Never describe a planned feature as implemented until it has been built and verified.

## 1. Technology architecture — standard multi-platform app

- **Mobile:** Flutter (Dart), one codebase for Android and iOS.
- **Web:** React + Next.js for laptop and desktop browsers.
- **Backend API:** Python + FastAPI for core application logic, authentication integration, lessons, and progress.
- **AI service:** Python services for explanations, summaries, question generation, OCR, and document understanding.
- **School administration:** C# + .NET teacher/school administration dashboard, primarily for Windows and desktop use.
- **Heavy processing:** C++ libraries where useful for PDF rendering and image-scan enhancement.
- **Database:** PostgreSQL through Supabase.
- **Storage:** Supabase Storage and/or S3 for PDFs, images, videos, avatars, and learner files.
- **Authentication:** Supabase Auth.
- **Offline:** Service worker and local storage on web; SQLite on mobile.
- **Hosting:** GitHub Pages for the landing page, Vercel for the web application, Google Play Store and Apple App Store for mobile distribution.

Architecture should be selected for maintainability, security, scalability, and actual product needs. Do not add a technology merely for investor optics; document the role and deployment status of each component accurately.

## 2. School-filtered registration and login

Every learner belongs to a school or selects the Independent pathway. Avoid a generic, context-free signup.

### Onboarding flow
1. Choose country (initial launch: Nigeria).
2. Choose level: Primary, Secondary, University, or Independent.
3. Search for and select a school.
4. Collect the relevant academic details:
   - **Secondary:** class/year and arm/track (Science, Arts, or Commercial).
   - **University:** faculty, department, and level (100L, 200L, etc.).
   - **Primary:** class (Primary 1–6).
   - **Independent:** appropriate self-directed learning profile.
5. Verify through an available method: school email, admission number, or school code. Verification methods must be configured and validated per institution; do not imply every school supports all methods.
6. Choose an avatar and theme.
7. Enter the personalised dashboard.

### Personalisation
The dashboard and course catalogue should load the learner's actual courses based on school, level, department/class, and approved curriculum mapping. Example:
- UNILAG Statistics 100L: STA 111, MTH 101, PHY-CM 101, COS 101, and other mapped courses.
- SS2 Commercial: Accounting, Commerce, Economics, and other mapped subjects.

One shared application should support different learning environments through configuration and data, not separate hard-coded apps.

### School not found
Offer **Add my school**. The request enters an admin review queue. The target response time is 24 hours, but show this as a target until an operational review process and service-level commitment exist.

## 3. Visual identity, colour, and interaction

### Light theme
- Background: `#F7F8F5` (off-white)
- Cards: `#FFFFFF`
- Primary: `#0E7A5F` (deep green)
- Secondary: `#FFC93C` (warm yellow; reserved for streaks and badges)
- Heading text: `#1A1A1A`
- Body text: `#5A5A5A`

### Dark theme
- Background: `#121815`
- Cards: `#1C2420`
- Primary: `#2ECC8F`
- Heading text: `#FFFFFF`
- Body text: `#B0B0B0`

### Style rules
- Typography: Inter or Nunito Sans, consistently applied.
- Cards: 16px corner radius.
- Buttons: 12px corner radius.
- Avatars: 50px default circular presentation; larger profile avatar as specified below.
- Icons: line icons, not emoji icons in the interface.
- Motion: subtle 0.2–0.4 second ease-out transitions. Avoid spinning and noisy bounce effects.
- Welly Owl provides branded loading and success moments instead of a generic spinner where appropriate.
- Theme preference: Light, Dark, or Follow device/system.
- Theme changes must be smooth and avoid a white flash during initial render.

## 4. Learner profile and avatars

### Profile header
- Large circular avatar (120px).
- Learner name.
- School and academic identity badge, e.g. University · 100L · Statistics · UNILAG.
- School logo when a suitable verified asset is available.
- Edit action.

### Profile statistics
Show real, calculated values such as:
- Current study streak.
- Lessons completed.
- Average practice score.

Example values in the design brief (12-day streak, 24 lessons, 86% average) are illustrative only and must never be shown as a learner's real statistics unless supported by their data.

### Profile sections
- My Courses with progress indicators.
- My Goals, e.g. “Finish STA 111 by Dec 20”.
- My Uploads for scans, PDFs, and other personal materials.
- Settings: avatar, level/class, theme, notifications, language, privacy, and log out.

### Avatar collection
Provide 24 selectable avatars:
- 8 realistic student illustrations reflecting a range of Nigerian styles and appearances (e.g. braids, afro, hijab, glasses, cap).
- 8 fun illustrated choices, including Welly Owl, fox, cat, panda, lion, and others.
- 8 professional initials-based avatars with coloured backgrounds (e.g. “ML” in green).

On selection, the avatar enlarges with a green selection ring. The chosen avatar is reused consistently in the dashboard, leaderboard, comments, and other social surfaces. Do not use stereotyped or demeaning depictions.

## 5. Responsive navigation and user experience

The same product adapts its layout to the device. Mobile is the primary design target, while tablet and desktop provide richer study and administration layouts.

### A. Mobile (360–430px)
**Layout:** single column, thumb-friendly.

**Sticky top bar:**
- Small avatar and personalised greeting.
- Search.
- Streak indicator.
- Notifications.

**Persistent bottom navigation (five items):**
- Home
- Learn
- Central, visually prominent AI action
- Practice
- Planner

The AI action opens the AI Center as a bottom sheet.

**Home screen order:**
1. Greeting and today's tasks.
2. Continue Learning feature card with course, topic, progress, and Continue action.
3. Quick actions: Upload Document, Scan, Flashcards, Past Questions.
4. Recommended For You horizontal list.
5. Today's Planner checklist.

**Learn screen:**
- Search.
- Subject/course filter chips.
- Vertical course list with cover, progress, and Continue action.

**AI Center bottom sheet:**
- Upload Picture.
- Upload Document (PDF, DOCX, PPT).
- Scan Document (camera).
- Ask a Question.
- Summarise My Notes.

**Practice:**
- Choose topic.
- Choose 5, 10, or 20 questions.
- Start a full-screen quiz with one question at a time, large tap targets, and a clear Next transition.

**Planner:**
- Monday–Sunday calendar strip.
- Today's task checklist.
- Floating add-task action.

**Mobile motion:**
- Tab transition around 0.25 seconds.
- Subtle staggered card entrance.
- 3D flashcard flip.
- Press feedback around scale 0.97.
- Small, restrained success confetti.
- Keep important controls within comfortable thumb reach, especially the lower 60% of the screen.

### B. Tablet (768–1024px)
**Layout:** two-column study workspace with fixed, collapsible left navigation (icons and labels).

- Home: approximately 60% main learning column and 40% planner/progress/streak column; right-side summary may remain sticky.
- Lesson reader: chapter list on the left; lesson content and video in the main area; note-taking available alongside the lesson.
- Library/textbook reader: chapter navigation, comfortable reading area, highlights, and bookmarks.
- AI panel: slides in from the right at approximately 40% width while keeping the lesson visible.
- Flashcards: two cards per row with generous tap targets.

Primary use case: longer reading, video learning, and note-taking at home or school.

### C. Laptop and desktop (1024px and above)
**Layout:** full left sidebar, top bar, and three-column workspace where useful.

**Sidebar (about 220px):**
- ReadWell identity.
- Home, Learn, Library, AI, Practice, Flashcards, Planner, Progress.
- Bottom profile summary and settings.

**Top bar:**
- Prominent search for lessons, textbooks, and questions.
- Streak, notifications, and avatar.

**Home dashboard:**
- Main column: Continue Learning and recommended lesson grid.
- Right column: planner, progress chart, achievements; sticky when useful.

**Lesson page:**
- Left: syllabus and chapters.
- Centre: lesson content and large video player.
- Right: AI panel and notes, visible alongside the lesson.

**Library:**
- Textbook cover grid (target four per row on suitable screens).
- Filters for subject, level, and resource type.
- Reader opens within ReadWell, with chapter navigation.

**Practice:**
- Left: question list.
- Centre: active question.
- Right: timer and progress.

**Teacher/school administration:**
- Desktop-first administrative experience.
- View students, progress, assignments, and learners who may need support.
- Upload lectures or learning materials for a department or class.
- Access must be role-based and limited to authorised school personnel.

**Desktop motion:** subtle card lift on hover and smooth sidebar collapse/expand. No mobile bottom navigation on desktop.

## 6. Curriculum and built-in content

**Core rule:** the learning experience should keep learners inside ReadWell wherever licensing and technical constraints permit. External links may be used for legitimate open resources, but they should not replace the intended in-app reader and learning experience.

### Primary (Primary 1–6)
Subjects:
- English
- Mathematics
- Basic Science
- Basic Technology
- Social Studies
- Phonics
- Verbal and Quantitative Reasoning

Content:
- Short lessons with illustrations and audio.
- Five-question practice activities.
- Spelling and foundational learning games.

Proposed resources:
- ReadWell Phonics Book.
- ReadWell Maths Basics.
- Open Primary Readers, subject to suitable open licences.

### Secondary
**Science:** Physics, Chemistry, Biology, Further Mathematics, Mathematics, English, Computer Science, Technical Drawing, Agriculture.

**Arts:** Literature, Government, CRS/IRS, History, Yoruba/Igbo/Hausa, Economics, Geography, Fine Art.

**Commercial:** Accounting, Commerce, Business Studies, Economics, Government, Mathematics, English.

Exam preparation modes:
- WAEC Mode.
- JAMB Mode.
- NECO Mode.

Past-question content must be properly licensed, public-domain, permissioned, or otherwise lawfully usable. Do not reproduce copyrighted question banks without permission.

### University
Example: UNILAG Faculty of Science / Statistics 100L:
- STA 111
- MTH 101
- PHY-CM 101
- CHM-CM 101
- BIO 101
- COS 101
- GST 111
- LAG-FRE 135

Each course should support:
- Syllabus.
- Lessons.
- Textbook chapters or linked licensed resources.
- Videos.
- Practice.
- Flashcards.
- Past questions where legally available.

Course catalogues must be configurable by institution, department, academic session, and course outline. The UNILAG example is not a universal university curriculum.

### Built-in library — target for initial release
- Five OpenStax resources: Statistics, College Algebra, Biology, Chemistry, and Physics (select exact titles/editions and verify licences and availability).
- Two ReadWell original resources: GST 111 Use of English and JAMB Practice Pack (200 questions).
- Dictionary with tap-to-define interaction.
- Formula sheet.
- Periodic table.
- Calculator.

OpenStax and other third-party materials must retain required attribution and comply with their individual licences. ReadWell originals must be authored or commissioned and quality-reviewed.

## 7. AI Center, uploads, and scanning

One AI Center provides the entry point for learning assistance.

### Supported input types
- Images: textbook pages, whiteboards, and handwritten work.
- Documents: PDF, DOCX, PPT/PPTX, and TXT.
- Camera scans with auto-crop, straighten, enhancement, and PDF export.
- Audio recording for lecture transcription and summarisation.

### AI actions after upload
1. Explain the material simply at the learner's level.
2. Summarise it in five concise bullets.
3. Generate ten questions from the document.
4. Create flashcards automatically.
5. Review a learner's work and explain corrections step by step.
6. Save the material and generated study aids to the learner's private Library.

### Privacy and safety
- Uploads are private by default.
- Other learners and teachers cannot see personal uploads unless the learner explicitly shares them through a clearly explained sharing flow.
- Apply per-user access controls, secure storage, retention policies, and appropriate data deletion.
- Validate file type and size; scan uploads for malware; protect against malicious documents and prompt injection.
- Do not use uploaded learner data for model training without a valid, clearly disclosed legal basis and consent where required.
- AI feedback should be educational, transparent about uncertainty, and age-appropriate.

## 8. Lectures, reminders, and planner

### Lectures
- Lecture notes with an in-app PDF reader.
- Lecture videos with an in-app player.
- Lecture audio.
- Authorised lecturer uploads for the relevant department/class.
- Push notifications when new relevant material is published.
- Download for offline access where licensing and permissions allow.

### Smart reminders
Examples:
- A learner's usual study time was missed; offer a gentle 15-minute catch-up suggestion.
- Assignment deadlines.
- Exam countdowns.
- Revision sessions.
- Streak reminders.

Channels:
- Push notifications.
- In-app notifications.
- Email.

Example schedule for an assignment due tomorrow at 11:59pm: reminder today at 6pm, tomorrow at 9am, and tomorrow at 6pm. Learners must be able to configure or disable reminders. Avoid guilt-based or intrusive messaging.

### Planner
- Calendar, list, and Today views.
- Task fields: title, subject, date, reminder.
- Google Calendar synchronisation is a future integration and must use authorised account connection and consent.

## 9. First-run product tour

Four swipeable screens. The tour should demonstrate the learner's real personalised space rather than teach them where to click.

1. **Welcome:** “Welcome to ReadWell, [name]. Your personal learning space.”
2. **Your Space:** Show the learner's actual dashboard and say, for example, “This is your Statistics space.”
3. **The Cycle:** Visualise Learn → Understand → Practise → Revise, reinforcing that the learner can bring the workflow together in one app.
4. **Start:** “Ready? Let’s start with your first lesson.” The Start Learning action must open a real, available lesson—not an empty or placeholder page.

If a course or lesson is not yet available, provide a clear, useful next step rather than a broken destination.

## 10. Business model and investor narrative

### Freemium
**Free:**
- Lessons.
- Library.
- Five AI uses per day.
- Planner.

**Premium:**
- Higher or unlimited AI usage under a fair-use policy.
- Offline downloads.
- Expanded scanning.
- Exam Mode.

**School plan:**
- School administration dashboard.
- Teacher uploads.
- School-level analytics and progress tools.

Pricing, quotas, AI fair-use limits, and school contracts must be validated before launch.

### Pitch line
“ReadWell is Duolingo for school + Khan Academy for exams + Notion for students — built for Africa, all in one app.”

This is positioning language, not a claim of affiliation with or endorsement by those companies.

### Investment thesis
- **Retention:** useful study routines, streaks, reminders, and planning can encourage repeat learning.
- **Personalisation:** institution and curriculum-aware learning spaces can create differentiated value.
- **Learning evidence:** privacy-conscious progress data can help show learning activity and outcomes.
- **Scalability:** licensed open resources, original content, AI-assisted tools, and educator contributions can expand the catalogue.

Claims about retention, learning improvement, defensibility, and scale must be supported by measured evidence rather than presented as proven outcomes.

## 11. Build order and release phases

### Phase 1 — MVP
- Flutter mobile application.
- Python backend.
- School-filtered registration and login.
- Dark/light/system theme.
- Avatar selection.
- Ten complete, quality-reviewed courses.
- AI upload workflow.

**MVP acceptance principle:** a learner can register, be correctly associated with a school or Independent pathway, enter a personalised learning space, complete a real lesson, use the core AI upload workflow, and reliably return to their saved progress.

### Phase 2
- Camera/document scanner.
- Smart reminders.
- Teacher/school dashboard.

### Phase 3
- Full Primary and Secondary curriculum coverage.
- Parent/guardian view.
- Full offline learning capability.

## 12. Product-wide quality requirements

- **Functional integrity:** every visible control must do what it says; no dead buttons, empty destinations, or fake progress.
- **Responsive design:** test on small Android phones, larger phones, tablets, laptops, and desktop browsers.
- **Accessibility:** readable contrast, scalable text, keyboard support on web, screen-reader labels, and accessible touch targets.
- **Performance:** optimise images, document processing, loading, and low-bandwidth experiences.
- **Offline clarity:** indicate which content is downloaded and available offline; synchronise safely when connectivity returns.
- **Security:** role-based access, row-level security, secure secrets, protected uploads, and privacy-by-default.
- **Content quality:** curriculum alignment, editorial review, accurate answer keys, and clear source/licence records.
- **Reliability:** backups, monitoring, error reporting, and tested recovery.
- **Honest status reporting:** distinguish designed, implemented, deployed, and verified features. Never claim a feature works until it has been tested in the relevant environment.

---

**Canonical principle:** ReadWell is a complete, personalised learning ecosystem—not merely a website, chatbot, online library, or collection of disconnected tools. Its learner journey brings together learning, understanding, practice, revision, and academic organisation in one coherent product.
