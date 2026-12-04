# ReadWell implementation status
**Updated:** 4 December 2026  
**Specification:** [READWELL-BIBLE.md](./READWELL-BIBLE.md)

This status separates committed source code from services that still require Supabase setup and live testing.

## Phase 1 — Experience foundation
- Responsive ReadWell shell, onboarding, authentication entry points, learner profiles and 24 selectable illustrated avatars.
- Home, Learn, AI Centre, Notes, Library, Practice, Flashcards, Planner, Video Lessons, Progress and Profile navigation.
- Desktop sidebar, mobile slide-out navigation and bottom navigation.
- Light/dark themes and PWA cache versioning.

## Phase 2 — Learning workspace (implemented in source)
- Starter lesson workspaces with short explanations, knowledge checks and lesson completion tracking for Mathematics, Statistics, Computer Science, Research & Writing, Data Analysis, Physics, Chemistry, Biology and French.
- Course completion metrics and progress dashboard.
- Notes, flashcards, planner tasks, lesson progress and course grades now have Supabase persistence paths, with local browser storage retained as a fallback.
- Added a 5-point CGPA calculator with course credit units, grade points and semester records.
- Added a StudyKit entry inside ReadWell that links to the existing StudyKit project.
- Added migration `20261204000100_readwell_phase2_phase3_workspace.sql` for cloud notes, flashcards, planner tasks, lesson progress, course grades and document text metadata.

## Phase 3 — PromptLab AI and document intelligence (implemented in source)
- AI requests now support explanation, quiz generation and flashcard generation modes.
- AI Centre can attach extracted text from a Library resource to the learner's question.
- Private Library upload flow targets the `readwell-private` Supabase Storage bucket and records resource metadata.
- Browser-side text extraction supports PDF, DOCX, XLSX, CSV, TXT, Markdown and IPYNB files.
- English OCR is available for PNG, JPG and WEBP images through Tesseract.js.
- Extracted text is capped at 30,000 characters per file; AI context is capped at 16,000 characters.
- The Edge Function treats attached documents as untrusted source material and does not follow instructions embedded in them.

## Required live setup — not completed by GitHub commits
1. Apply Supabase migrations in order: 00100, 00200, 00300, 00400, then 20261204000100.
2. Deploy the updated `readwell-ai` Edge Function.
3. Configure `READWELL_AI_BASE_URL`, `READWELL_AI_API_KEY` and `READWELL_AI_MODEL` as Supabase secrets. Never put provider keys in browser code or GitHub.
4. Confirm the private Storage bucket and its owner-only policies are present.
5. Sign in and test cross-device notes, flashcards, planner tasks, grades, lesson progress, private file uploads, extraction and AI responses.

See [PHASE-2-3-SETUP.md](./PHASE-2-3-SETUP.md) for the exact deployment sequence.

## Current limitations
- The Supabase migration has been committed but has **not** been applied to the live database.
- The Edge Function source has been updated but has **not** been deployed; AI will not respond until deployment and provider secrets are configured.
- Course content is a starter lesson pack, not a complete verified national or university curriculum. Some unlisted subjects still use a generic starter lesson path.
- CGPA uses a common 5-point scale; learners must confirm their institution's official grading rules.
- PDF/DOCX/XLSX extraction and image OCR run in the browser and require the relevant CDN libraries to load. Scanned PDFs with no text layer are not OCR'd yet; image uploads use English OCR.
- Uploaded originals and extracted text are stored in the private Supabase bucket/database only after the migrations are applied and the signed-in upload flow succeeds.
- Notes, flashcards, planner tasks, progress and CGPA cloud sync are not live until the migration is applied.
- No signed-in browser/device acceptance test has been completed for this phase.
- Flutter mobile apps, Next.js production web app, FastAPI processing service, C# school admin dashboard, push reminders and two-way calendar sync remain future work.

## Validation
- Previous ReadWell JavaScript syntax and repository checks passed before the Phase 2/3 work.
- A new GitHub Actions quality check and Pages deployment must complete successfully for the current commit before calling this release deployed.
