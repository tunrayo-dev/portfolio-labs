# ReadWell Learn Suite — Creative Tech rollout

The default ReadWell entry now opens the new Creative Tech experience. The previous browser workspace is preserved at [legacy.html](../../projects/readwell/legacy.html).

## What is included
- Public homepage and learner workspace for primary, secondary and university levels.
- AI Studio specialist selector (Tutor, Document Analyst, Maths & Science, Writing Coach, Coding Mentor, Research Assistant).
- Profile customisation with image preview and preset avatars.
- Local file selection and metadata preview; authenticated users can upload resources to the private Supabase bucket after applying the migration.
- TypeScript Supabase Edge Function gateway for provider-backed AI.
- Python document extraction service for PDF, DOCX, XLSX, CSV, text and Jupyter notebooks.
- SQL schema and row-level security policies for learner profiles, subjects and private resources.
- Code Lab language showcase for Python, TypeScript, SQL, C++ and C#.

## Enable cloud features
1. Apply `supabase/migrations/20261203000100_readwell_learning_workspace.sql` in the Portfolio Labs Supabase project.
2. Deploy the Edge Function: `supabase functions deploy readwell-ai`.
3. Set server-side secrets (never browser keys): the shared fallback is `READWELL_AI_BASE_URL`, `READWELL_AI_API_KEY`, and `READWELL_AI_MODEL`. Optional specialist overrides use the suffixes `TUTOR`, `DOCUMENT`, `MATHS`, `WRITING`, `CODING`, and `RESEARCH`, each with its own `READWELL_<SUFFIX>_BASE_URL`, `READWELL_<SUFFIX>_API_KEY`, and `READWELL_<SUFFIX>_MODEL`. Each configured endpoint must support an OpenAI-compatible `/chat/completions` API.
4. Ensure the learner is signed in through the existing Portfolio Labs Supabase client before using AI or cloud uploads.
5. Install the document service dependencies from `services/readwell-documents/requirements.txt` and run behind an authenticated private gateway. Do not expose the extraction service publicly without authentication, rate limits, malware scanning and file-retention controls.

## Current implementation boundaries
- The GitHub Pages frontend is static. The AI gateway and Python document service are source code only until deployed.
- AI requests are real provider calls only after the Edge Function is deployed and secrets are configured. The interface does not fabricate model answers.
- File inputs show local previews; authenticated cloud upload uses the private storage bucket after the SQL migration is applied.
- The new profile editor stores preferences locally and attempts cloud profile sync when a valid Supabase session exists.
- OCR for handwritten pages, Google Drive/Sheets OAuth import, full spreadsheet reasoning, notebook execution, code execution, school management and community features are not enabled yet. They require additional services, permission flows and safety controls.
- Uploaded materials are capped at 12 MB in the current service scaffold. Do not treat local previews as cloud backups.

## Languages used meaningfully
- TypeScript: authenticated AI orchestration gateway.
- Python: document extraction and tabular/notebook preprocessing.
- SQL: profile, subject, resource and private-storage policies.
- C++, C#: future guided coding curricula and exercises; no unsafe browser-side code execution is included.
