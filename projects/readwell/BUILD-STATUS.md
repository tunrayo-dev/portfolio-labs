# ReadWell implementation status
**Updated:** 4 December 2026  
**Specification:** [READWELL-BIBLE.md](./READWELL-BIBLE.md)

This status separates committed source code from services that still require provider configuration and live learner testing.

## Phase 1 — Experience foundation
- Responsive ReadWell shell, onboarding, authentication entry points, learner profiles and 24 selectable illustrated avatars.
- Home, Learn, AI Centre, Notes, Library, Practice, Flashcards, Planner, Video Lessons, Progress, CGPA, StudyKit and Profile navigation.
- Desktop sidebar, mobile slide-out navigation and bottom navigation.
- Light/dark themes and PWA cache versioning.
- The app already has a Primary / Secondary / University / Independent level switcher and loads published curriculum nodes from Supabase at sign-in.

## Phase 2 — Learning workspace
- Starter lesson workspaces with short explanations, knowledge checks and lesson completion tracking for Mathematics, Statistics, Computer Science, Research & Writing, Data Analysis, Physics, Chemistry, Biology and French.
- Course completion metrics and progress dashboard.
- Notes, flashcards, planner tasks, lesson progress and course grades have Supabase persistence paths, with local browser storage retained as a fallback.
- 5-point CGPA calculator with course credit units, grade points and semester records.
- StudyKit entry inside ReadWell links to the existing StudyKit project.
- Migration `20261204000100_readwell_phase2_phase3_workspace.sql` creates cloud workspace tables and document text metadata.

## Phase 3 — AI and document intelligence
- AI requests support explanation, quiz generation and flashcard generation modes.
- AI Centre can attach extracted text from a Library resource to the learner's question.
- Private Library upload flow targets the `readwell-private` Supabase Storage bucket and records resource metadata.
- Browser-side text extraction supports PDF, DOCX, XLSX, CSV, TXT, Markdown and IPYNB files.
- English OCR is available for PNG, JPG and WEBP images through Tesseract.js.
- Extracted text is capped at 30,000 characters per file; AI context is capped at 16,000 characters.
- The Edge Function treats attached documents as untrusted source material and does not follow instructions embedded in them.
- The `readwell-ai` Edge Function has been deployed. Actual AI responses still depend on valid server-side provider secrets and provider availability.

## Phase 4 — Unified curriculum foundation (database applied and verified)
- Existing curriculum hierarchy retained and extended; no duplicate public `users` table was created. Supabase Auth remains the identity source and `readwell_profiles` stores the learner's active curriculum node.
- The shared `curriculum_nodes` table uses `level`, `node_type`, `parent_id`, `code`, `title`, `slug`, `exam_boards`, `metadata` and publication status.
- Before this increment the live catalogue contained 428 nodes: Primary 73, Secondary 145 and University 210.
- Applied migration `20261204000200_readwell_curriculum_tree_foundation.sql`; live catalogue now contains 436 nodes: Primary 73, Secondary 145 and University 218.
- The catalogue includes Basic 1–6, JSS 1–3, SSS 1–3, secondary tracks and exam tracks, seven university faculty groupings, 36 departments and university course entries.
- Added eight institution-scoped course offerings under the Statistics department for the UNILAG Statistics 100L pilot: STA 111, MTH 101, PHY-CM 101, CHM-CM 101, BIO 101, COS 101, GST 111 and LAG-FRE 135.
- The eight pilot course entries are explicitly tagged in metadata as requiring verification against the current official UNILAG course registration/handbook. They are catalogue mappings, not a claim that all titles/codes are confirmed.
- Added curriculum metadata and hierarchy indexes. RLS is enabled; the published-curriculum SELECT policy permits published nodes to be read while learner-specific records remain protected.
- Repeatable seed script: [supabase/seed/readwell_curriculum.sql](../../supabase/seed/readwell_curriculum.sql).

## Phase 5 — Adaptive curriculum experience (source committed)
- The Home and Learn views now render from the learner's active curriculum node instead of fixed, generic subject cards.
- Added a curriculum picker for Primary and Secondary classes, Secondary tracks, and University faculty/department.
- Changing class, track, faculty or department updates the active curriculum node and saves it to the learner's Supabase profile, with local profile fallback.
- The selected level is exposed as a UI data attribute so Primary, Secondary and University can use distinct visual density and corner-radius treatments.
- Course discovery reads the published curriculum tree. For a University of Lagos / Statistics profile, the course list filters to the eight institution-tagged pilot offerings rather than mixing in the wider department catalogue.
- The onboarding save path now includes `active_curriculum_node_id`, so the first selected class/department is not lost after onboarding.
- Updated app asset versions and service-worker cache to v7 to prevent older cached screens from persisting.
- JavaScript syntax check passed on the preceding v7 cache commit. The subsequent small institution-filter refinement is committed separately; its Vercel checks were pending at last inspection.

## Phase 5 remaining acceptance checks
- Sign in and switch among Primary, Secondary and University on a real browser.
- Confirm the selected class, track, faculty and department persist after refresh and on a second device.
- Confirm each class displays the correct published subjects and each university department displays its actual course offerings.
- Confirm the UNILAG Statistics profile displays only the eight tagged pilot course offerings and reconcile the course codes/titles against official registration data.
- Verify mobile picker usability and course-card actions on Android and desktop.
- This UI is source-committed but has not yet completed a signed-in end-to-end browser acceptance test.

## Phase 6 — Topic, lesson and CBT foundations (database applied)
- Applied Supabase migration `20261204000300_readwell_phase6_topic_lessons_assessments.sql` and committed the matching migration file.
- Added `readwell_lessons` for structured lesson content, learning objectives, estimated duration, source attribution, versioning and draft/review/published lifecycle.
- Added `readwell_assessment_items` for curriculum-linked practice and mock-exam questions with item type, difficulty, marks and publication state.
- Correct answers and marking notes live in the non-exposed `readwell_private.assessment_keys` schema. They are not selectable by anon/authenticated browser clients; service-role access is reserved for trusted server-side marking.
- Added `readwell_assessment_attempts` with owner-scoped RLS so learners can only read and manage their own attempts.
- Added `readwell_content_sources` to track publisher, URL, licence, attribution, reuse permission and review date. Only sources cleared beyond the review-required state are readable through the client.
- Added four draft topic nodes beneath the UNILAG Statistics 100L STA 111 pilot course. They remain unpublished and explicitly marked as requiring syllabus verification; they are planning placeholders, not an official course outline.
- Live verification confirmed all five new tables/schemas have RLS enabled and the four draft topics exist. Lesson/question/attempt tables are intentionally empty until reviewed content and server-side marking are connected.

## Phase 6 remaining implementation
- Connect the Learn view to published topic nodes and structured lessons; preserve starter lessons as fallback during content migration.
- Build a CBT runner that loads published question prompts, submits responses to a trusted marking endpoint, and stores only the learner's own attempt.
- Implement server-side marking using the private answer-key schema. Do not expose correct answers in browser queries or ship answer keys in static JavaScript.
- Populate lessons and question banks only from verified syllabi and appropriately licensed/attributed sources.
- Add topic-level content for Primary, Secondary, and the remaining UNILAG Statistics pilot courses after source verification.


## Phase 7 — Academy and CBT learner interface (source committed; live acceptance pending)
- Added `projects/readwell/academy.js`, loaded by the ReadWell app shell. The Learn page now receives a Structured Lessons & CBT Practice entry point.
- The Academy reads the signed-in learner's active curriculum node, loads its published course/subject nodes, then loads published topic nodes, structured lessons and assessment prompts from Supabase.
- UNILAG Statistics profiles filter to institution-tagged University of Lagos Statistics pilot courses when those mappings exist, avoiding unrelated university-wide course entries.
- Topic pages show only published lessons and published assessment prompts. If reviewed content is not available, the learner sees a clear content-review message rather than placeholder lessons or questions.
- Practice mode presents one question at a time, records selected responses, and calls the existing protected `readwell-assess` Edge Function for marking and attempt persistence. Feedback is shown only after submission.
- PWA shell cache bumped to v8 and Academy script added to the offline app shell.
- Remaining: browser acceptance test with a signed-in learner, publish reviewed lessons/questions with answer keys, and test the full assessment submission path. Current live lesson and assessment tables are empty, so the CBT flow cannot yet be completed with real published questions.

## Phase 7 — Curriculum lessons and secure CBT (implemented; review content remains unpublished)
- ReadWell Learn now loads published lesson records from `readwell_lessons` and displays course-linked lesson content with completion tracking. Existing starter lessons remain a fallback when no reviewed lessons are published.
- Practice now has a curriculum-aware CBT setup with course selection, 5/10/20 question sets, practice/mock-exam modes, question navigation, flagging, a mock timer, single-choice and short-answer input, submission and post-submission review.
- Deployed the authenticated `readwell-assess` Edge Function. It verifies the learner session, accepts only published questions within the selected course/topic hierarchy, reads private answer keys server-side, calculates marks, and stores the attempt.
- Tightened assessment-attempt permissions: authenticated learners can read only their own attempts; only the trusted service role can write scores and response records.
- Added a handbook-based STA 111 lesson draft in `review` status with source attribution marked review-required. It is not learner-visible until academic/content review and publication.
- Frontend cache version bumped to v8.
- No published CBT questions are seeded yet; the Practice screen reports this honestly and retains AI-generated personal practice from learner-provided notes.
- Latest Vercel deployment checks reported a build-rate-limit failure. Source is committed, but this increment must not be described as deployed to the live web app until Vercel completes a successful build.


## Latest update — STA 111 draft content (4 December 2026)
This section supersedes earlier statements above that the lesson and assessment tables are empty.
- Read the uploaded Department of Statistics handbook directly. STA 111 course contents and learning outcomes are on printed page 8; the B.Sc. Statistics course table is on printed page 2.
- Seeded four lesson drafts under the existing STA 111 topic nodes: descriptive statistics; data types, sources and collection; organising/presenting data; and measures of location, partition and dispersion.
- Seeded eight multiple-choice model practice questions and eight corresponding answer keys in the private schema.
- All four lessons and eight questions remain `draft`. The source record is marked `review_required`; none of this material is published to learners.
- Questions are labelled `model_practice_question`, not official past questions.
- Repeatable seed: [supabase/seed/readwell_sta111_drafts.sql](../../supabase/seed/readwell_sta111_drafts.sql).
- Live verification: 4 draft lessons, 8 draft questions and 8 private answer keys. Published lesson/question counts remain zero.
- Current live curriculum count is 440 nodes: the earlier 436-node catalogue plus four STA 111 draft topic nodes.

## Database verification
- Live Supabase query confirmed 440 curriculum nodes, including all eight UNILAG Statistics 100L pilot course nodes and four draft STA 111 topic nodes.
- Confirmed `curriculum_nodes` has RLS enabled and one published-curriculum SELECT policy.
- Existing hierarchy indexes are present; the new migration adds metadata and level/parent/type indexes.
- Security advisor findings remain on pre-existing public SECURITY DEFINER functions `handle_new_user()` and `rls_auto_enable()`, plus disabled leaked-password protection. These were not modified as part of curriculum work.
- Performance advisor identified several pre-existing unindexed foreign keys and RLS policy init-plan warnings in other tables. They are recorded for a separate security/performance pass.

## Required live testing / remaining work
1. Sign in with a learner profile, switch between Primary, Secondary and University, and confirm the selected class/department persists after refresh and on another device.
2. Confirm the University / Statistics profile displays the eight pilot courses. Verify every course code/title against the current official UNILAG registration information before relying on them academically.
3. Test notes, flashcards, planner tasks, grades, lesson progress and private uploads across refresh and devices.
4. Test AI explanation, document context, quiz and flashcard generation after confirming the provider secrets are valid.
5. Expand lesson content and add topic-level NERDC, WAEC, NECO, JAMB and institution syllabi only after source verification.
6. Build a reviewed CBT question bank and resource attribution/licence registry before ingesting external materials.
7. Select an embedding model and exact vector dimension before enabling pgvector/RAG. Vector search is not yet enabled.

## Current limitations
- 436 nodes are a structured curriculum catalogue, not 436 complete lessons or a verified national syllabus.
- Primary and secondary nodes currently map classes and subjects; topic-level outcomes and scheme-of-work coverage still need verified content.
- The UNILAG Statistics pilot entries need confirmation against the current official course registration/handbook.
- The lesson bank remains starter content; some unlisted subjects use a generic starter lesson path.
- CGPA uses a common 5-point scale; learners must confirm their institution's official grading rules.
- Scanned PDFs with no text layer are not OCR'd yet; image uploads use English OCR.
- No signed-in end-to-end learner acceptance test has been completed for the latest curriculum increment.
- Flutter mobile apps, Next.js production web app, FastAPI processing service, C# school admin dashboard, push reminders and two-way calendar sync remain future work.

## Validation
- Database migration applied successfully.
- Live verification query returned 436 nodes, all eight pilot course entries, RLS enabled and the published SELECT policy.
- GitHub Actions quality and Pages deployment should be checked against the latest commit before claiming the newest documentation release is deployed.

## Latest update — cross-discipline catalogue and AI attachments (4 December 2026)
- Expanded the university starter catalogue beyond the original 7 faculty groups: the live tree now has 10 faculty groupings, 57 departments and 256 university course entries (plus existing exam/topic nodes).
- Added Agriculture and Veterinary Sciences, Education, and Environmental and Built Environment faculty groupings; added departments covering agriculture, animal science, crop science, fisheries, forestry, veterinary medicine, educational foundations/psychology, science/arts/business education, architecture, building technology, estate management, quantity surveying, urban/regional planning, surveying/geoinformatics, dentistry, public health, physiotherapy and radiography.
- Added 84 cross-institutional starter course concepts across those departments. These entries intentionally have no invented institution-specific course codes and carry verification metadata. Confirm exact titles, course codes, level, credit units and syllabi against each institution before publishing learning content.
- Repeatable SQL seed: [readwell_university_catalogue_expansion.sql](../../supabase/seed/readwell_university_catalogue_expansion.sql).
- PromptLab AI now offers every Library file in its attachment picker, including files whose text must be extracted on demand; it also accepts fresh document/image attachments and a mobile camera capture for page photos.
- Scanned/image-only PDFs now fall back to English OCR on up to 12 pages when the PDF has no usable text layer. Normal text PDFs continue through PDF text extraction.
- AI attachment handling prepares extracted text for the current question; it does not silently save new files to the Library. Existing private Library files are retrieved through short-lived signed URLs and remain private.
- Bumped the app script and service-worker cache to v10.
- AI provider blocker confirmed from live Edge Function logs: ReadWell AI requests are reaching the deployed readwell-ai function but returning HTTP 503. The current function code returns this status when the server-side provider base URL, API key or model is not configured. Provider credentials must be added as Supabase Edge Function secrets; they must never be placed in browser code or pasted into chat. Once configured, test a simple greeting before testing document analysis.
- Remaining validation: run JavaScript syntax/build checks, test camera and document selection on Android, test existing Library attachment retrieval, and run a signed-in AI greeting after provider secrets are configured. A successful deployment or database seed does not by itself prove these browser flows work end to end.

- GitHub Actions JavaScript syntax validation passed on the catalogue-expansion commit (`47288454583`). This validates syntax only; live Android camera/OCR and AI provider acceptance tests remain outstanding.
