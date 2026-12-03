# ReadWell implementation status
**Updated:** 3 December 2026  
**Specification:** [READWELL-BIBLE.md](./READWELL-BIBLE.md)

This is an implementation snapshot, not a claim that the complete product blueprint has shipped.

## Implemented in the current GitHub Pages web prototype
- Reworked light/dark visual tokens to the ReadWell green/off-white/charcoal palette.
- Updated registration to collect country, education level, school, name, email, and password.
- Carries signup school and level metadata into the learner setup flow.
- Level-aware onboarding fields for Primary, Secondary, University, and Independent learners.
- School request submission UI backed by the proposed readwell_school_requests table.
- Responsive workspace with desktop sidebar and mobile five-item bottom navigation.
- Starter course lists for Primary, Secondary Science/Arts/Commercial, and a UNILAG Statistics university example.
- Home, Learn, AI Centre, Notes, Library, Practice, Flashcards, Planner, Video Lessons, Progress, and Profile sections.
- Local notes, flashcard, planner-task, and selected-file-name persistence.
- Existing Supabase Auth integration and profile upsert path.
- AI assistant calls the existing readwell-ai Supabase Edge Function when configured.
- Updated PWA manifest and service-worker cache to include the current app bundle.
- Added a selectable 24-option illustrated avatar set (student portraits, animal mascots, Welly Owl and initials) across onboarding and profile.
- Fixed AI requests for independent learners and improved visible loading/error feedback.
- Added independent learner support to the AI function and profile schema migration 004.
- Added [AI deployment and provider setup instructions](./AI-SETUP.md).

## Backend setup required
Apply these migrations in order in the linked Supabase project's SQL Editor:
1. 20261203000100_readwell_learning_workspace.sql
2. 20261203000200_readwell_onboarding_fields.sql
3. 20261203000300_readwell_school_directory.sql

The migration files are in supabase/migrations/. The migrations have been committed to GitHub but have **not** been applied to Supabase by this change.

## Not yet shipped / not yet verified
- Production Next.js web application and Vercel deployment.
- Flutter Android/iOS application.
- FastAPI backend and dedicated Python AI/document processing service.
- C#/.NET school administration dashboard and C++ processing libraries.
- Production school directory, admin approval workflow, and school-specific verification.
- Verified course catalogue and complete lesson content for the listed curricula.
- Actual private cloud file uploads, OCR, PDF/DOCX/PPT extraction, and audio transcription.
- AI-generated document summaries, assessments, and flashcards in the live service.
- Background push reminders and Google Calendar sync.
- Professionally art-directed avatar illustration pack and animated Welly Owl assets (current avatars are inline vector illustrations, not a commissioned character pack).
- Live browser/device testing of signup, onboarding, RLS, uploads, and AI.

## Current limitations to communicate
- Selected file names are stored locally; file bytes are not uploaded.
- Notes, cards, and planner tasks are local to the current browser/device.
- Practice currently produces simple revision prompts from pasted text, not a validated AI quiz.
- The school request action requires migration 003 and an operational admin review process.
- School verification is not active; do not enter admission numbers or school passwords.
- Course entries are starter catalogue items; detailed lesson content is not yet available.
- AI requires the Edge Function deployment and provider secrets. See `AI-SETUP.md`.

## Validation
- JavaScript syntax checks passed for auth.js, app-v3.js, and sw.js.
- PWA manifest JSON parsed successfully.
- GitHub Actions quality check passed for commit 187088fc4dd8cdca2eeaad49a0e707a186bb5595.
- The latest changes after that commit require a fresh quality-check and Pages deployment run; confirm their final status before announcing deployment.
- No interactive browser/device test has been performed in this implementation pass.
