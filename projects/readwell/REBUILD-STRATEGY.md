# ReadWell product rebuild strategy

## Product direction
ReadWell is a responsive, installable learning platform inspired by the learning flows of uLesson, Khan Academy and ALX. It should use original branding, original interface code and openly licensed or linked learning content—not copy proprietary course content, branding or assets.

## Learner journey
1. Public entry: explain ReadWell and provide Create account / Log in.
2. Authentication: Supabase email/password authentication.
3. Learner onboarding: collect display name, education level (Primary / Secondary / University), class/year and optional school.
4. Personal dashboard: open the learner's matching workspace and show the main tools.
5. Guided tour: explain every primary navigation destination and how to return to the dashboard.
6. Profile: update the learner's level, class, school and interests.

## Application areas
- Lessons & subjects: level-aware subject catalogue and links to trusted open resources.
- AI study assistant: authenticated specialist-based AI through the ReadWell Edge Function.
- Notes taker: create, edit and organise personal notes.
- Library: upload and organise personal study files.
- Practice & quizzes: generate practice prompts from pasted notes; document extraction is a separate backend dependency.
- Flashcards: animated flip cards and manual card creation.
- Study planner: assignments, revision sessions and reminders; export events as .ics.
- Video lessons: embed a user-selected YouTube video in the page.
- Progress: show recorded learning activity.
- Profile: customise learner information and appearance.

## Responsive and installable delivery
- Mobile-first layouts with tablet and desktop breakpoints.
- Accessible buttons, labels, focus states and reduced-motion support.
- PWA manifest and service worker for installability and an offline app shell.
- Dark/light theme preference.

## Backend and deployment dependencies
The GitHub Pages frontend is static. The Supabase client and project are configured in the repository, but the following deployment actions are required outside GitHub:
1. Apply SQL migrations in the linked Supabase project, including `20261203000100_readwell_learning_workspace.sql` and `20261203000200_readwell_onboarding_fields.sql`.
2. Deploy the `readwell-ai` Supabase Edge Function.
3. Configure the server-side AI provider URL, API key and model secrets.
4. Configure document extraction, secure file uploads, OCR and any calendar OAuth integration before advertising those features as live.

## Current implementation status
The account entry, learner onboarding UI, responsive app shell, navigation, theme toggle, first-run tour, notes, local flashcards, text-based practice prompts, local task planner, .ics export, YouTube embed field, PWA manifest and service worker have been added to the repository.

## Not yet production-complete
- The Supabase SQL migration must be applied before cloud profile fields work.
- AI requires the Edge Function deployment and provider secrets.
- Cloud file storage and document/OCR extraction are not wired into this new app shell.
- Calendar export is available; automatic Google/Apple calendar synchronisation is not.
- Browser notifications depend on user permission and browser support; background delivery is not guaranteed.
- Text-based question generation is a simple prompt builder, not a model-generated assessment engine.
- The textbook catalogue is a set of links to trusted external open-learning libraries, not a mirror of copyrighted books.
- Progress currently reflects the local features implemented in this first app shell.

## Release checklist
- Apply Supabase migrations and verify sign-up, email confirmation, login, profile upsert and sign-out.
- Deploy AI and document services with secrets and access controls.
- Test navigation and all forms on current Chrome, Safari, Firefox and Edge.
- Test small phones, iPhone Safari, Android Chrome, tablets, laptops and desktop widths.
- Test PWA installation and offline shell behaviour.
- Add curated curriculum-aligned content and verify every video and external resource.
- Run accessibility, security, privacy and data-retention reviews before public launch.
