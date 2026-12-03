# ReadWell AI service setup

The browser UI calls the Supabase Edge Function named `readwell-ai`. The function is source-controlled, but source code in GitHub does not automatically deploy it or configure a model provider.

## Required one-time setup

1. Open the Supabase project whose URL is configured in `assets/supabase-client.js`.
2. In the project terminal or a trusted local terminal with the Supabase CLI installed, link the repository:
   ```sh
   supabase link --project-ref rjlfdqlgtqlswhjxnaik
   ```
3. Deploy the function:
   ```sh
   supabase functions deploy readwell-ai
   ```
4. Add provider credentials as Supabase Edge Function secrets (never in browser JavaScript, GitHub commits, or a public file):
   ```sh
   supabase secrets set READWELL_AI_BASE_URL=https://api.openai.com/v1
   supabase secrets set READWELL_AI_API_KEY=YOUR_PROVIDER_API_KEY
   supabase secrets set READWELL_AI_MODEL=YOUR_CHAT_MODEL
   ```
   Replace the two placeholder values with an active provider API key and a model available to that provider. Keep the key private.
5. Sign in to the ReadWell website and test AI Centre with a simple question. Check Supabase Edge Function logs if the function returns an error.

## Supported provider contract

The function expects an OpenAI-compatible chat-completions endpoint at `{READWELL_AI_BASE_URL}/chat/completions`. The configured model must support chat completions. The API key is held only in Supabase secrets.

Optional specialist-specific secrets can override the default:
- `READWELL_TUTOR_BASE_URL`, `READWELL_TUTOR_API_KEY`, `READWELL_TUTOR_MODEL`
- `READWELL_DOCUMENT_BASE_URL`, `READWELL_DOCUMENT_API_KEY`, `READWELL_DOCUMENT_MODEL`
- `READWELL_MATHS_BASE_URL`, `READWELL_MATHS_API_KEY`, `READWELL_MATHS_MODEL`
- `READWELL_WRITING_BASE_URL`, `READWELL_WRITING_API_KEY`, `READWELL_WRITING_MODEL`
- `READWELL_CODING_BASE_URL`, `READWELL_CODING_API_KEY`, `READWELL_CODING_MODEL`
- `READWELL_RESEARCH_BASE_URL`, `READWELL_RESEARCH_API_KEY`, `READWELL_RESEARCH_MODEL`

If specialist-specific values are absent, the function uses the default `READWELL_AI_*` secrets.

## Not included by this setup

This enables text-based AI tutoring only. Document upload analysis, OCR, PDF/DOCX/PPT extraction, handwritten-work scanning, audio transcription, AI-created flashcards and generated quizzes require their own secure file-processing pipeline and are not made live by setting these three secrets.
