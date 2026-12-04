# ReadWell Phase 2 + Phase 3 setup

The application code and database/Edge Function source are committed, but GitHub Pages cannot apply database migrations or deploy Supabase Edge Functions for you.

## 1. Apply database migrations

Open the Supabase project configured in `assets/supabase-client.js`, then open **SQL Editor**. Apply the following migration files in this exact order:

1. `supabase/migrations/20261203000100_readwell_learning_workspace.sql`
2. `supabase/migrations/20261203000200_readwell_onboarding_fields.sql`
3. `supabase/migrations/20261203000300_readwell_school_directory.sql`
4. `supabase/migrations/20261203000400_readwell_independent_learning_level.sql`
5. `supabase/migrations/20261204000100_readwell_phase2_phase3_workspace.sql`

The final migration creates owner-protected tables for notes, flashcards, planner tasks, lesson progress and course grades. It also adds extracted document text fields to the existing resource table. The earlier migration creates the private `readwell-private` Storage bucket and its owner-only object policies.

## 2. Deploy the updated AI function

From a trusted terminal with the Supabase CLI installed:

```sh
supabase link --project-ref rjlfdqlgtqlswhjxnaik
supabase functions deploy readwell-ai
```

## 3. Configure the model provider

Set these as Supabase Edge Function secrets. Use a provider key and model you are authorised to use:

```sh
supabase secrets set READWELL_AI_BASE_URL=https://api.openai.com/v1
supabase secrets set READWELL_AI_API_KEY=YOUR_PROVIDER_API_KEY
supabase secrets set READWELL_AI_MODEL=YOUR_CHAT_MODEL
```

Do not commit provider credentials, put them in frontend JavaScript, or share them in chat. If the account requires a paid provider plan, ask a parent/guardian or the account owner to handle billing and credentials.

## 4. Test the release

After the migrations and function are deployed:

- Sign in and add a note, flashcard and planner task.
- Refresh and confirm they remain.
- Add a course lesson and mark it complete; confirm Progress updates.
- Add course grades and check the weighted GPA.
- Upload a small PDF, DOCX, XLSX, CSV, notebook or image; confirm the file appears in Library.
- Open PromptLab AI, attach the file and ask a question whose answer is in it.
- Generate a quiz and flashcards from pasted study material.

If a step fails, check Supabase Database, Storage and Edge Function logs. Do not assume a feature is live merely because its UI is visible.
