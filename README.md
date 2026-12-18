# MeetMind

Local-first prototype web app for recording meetings in the browser, storing transcripts and summaries, tracking action items, and exporting Markdown notes. Built with Next.js 16 (App Router), React 19, TypeScript, Groq Whisper, Google Gemini, and Supabase.

## Features (implemented)

- **Browser audio recording:** Uses `MediaRecorder` with a live Web Audio waveform visualizer (`components/Recorder.tsx`).
- **Processing pipeline UI:** Streams status updates over Server-Sent Events (`app/api/meetings/[id]/process/route.ts`).
- **Notes and action items:** Displays transcripts, summaries, decisions, Markdown export, and action-item CRUD.
- **Local JSON storage fallback:** Stores meeting records locally when Supabase environment variables are not configured.

## Tech stack

- **Framework:** Next.js `16.2.6` (App Router), React `19.2.4`, TypeScript `^5`
- **Styling:** Vanilla CSS
- **AI SDKs:** `groq-sdk` `^1.2.0`, `@google/generative-ai` `^0.24.1` (configured for `gemini-1.5-flash`)
- **Database and storage:** `@supabase/supabase-js` `^2.105.4` (schema in `supabase/schema.sql`) or local JSON fallback
- **Utilities:** `react-markdown` `^10.1.0`, `uuid` `^14.0.0`

## Quick start

### Prerequisites

- Node.js 20+ (Next.js 16 requirement)
- Optional: Supabase project, Groq API key, Google Gemini API key

### Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

See [`.env.example`](.env.example):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_STORAGE_BUCKET` (defaults to `meeting-audio`)
- `GROQ_API_KEY`
- `GEMINI_API_KEY`
- `NEXT_PUBLIC_APP_URL`

When using Supabase, apply `supabase/schema.sql` to your database and create the storage bucket referenced by `SUPABASE_STORAGE_BUCKET`.

### Commands

```bash
npm run dev     # Start Next.js dev server
npm run lint    # Run ESLint
npm run build   # Production build
```

No automated test suite is configured yet.

## Known limitations and bugs

This repository is an early prototype and has several blocking bugs to resolve before real use:

- **Inverted API key validation forces mock mode:** `hasGroqKey()` in `lib/transcribe.ts` returns `!key.includes('gsk_')`, and `hasGeminiKey()` in `lib/summarize.ts` returns `!key.includes('AIza')`. Because real Groq and Gemini keys contain those prefixes, valid keys are rejected and processing falls back to hardcoded mock transcripts and summaries.
- **Unvalidated upload path:** `app/api/meetings/upload/route.ts` passes the `?storagePath=` query parameter directly to `path.join(process.cwd(), 'public', 'uploads', storagePath)` without containment checks or authentication (similarly in `lib/db.ts` and `lib/transcribe.ts`). Do not expose this server to untrusted networks.
- **No authentication or Row-Level Security:** API routes have no authentication checks, and `supabase/schema.sql` defines no RLS policies.
- **Incomplete speaker diarization:** Groq Whisper is called with `response_format: 'text'`, which does not perform speaker diarization. Speaker labels appear only when input text already contains `[mm:ss] Name:` prefixes (as in the mock transcript).
- **Supabase/local parity gaps:** `app/api/meetings/[id]/share/route.ts` calls `supabaseAdmin` unconditionally (breaks in local mode), `components/ShareButton.tsx` does not handle failed responses, `components/AudioPlayer.tsx` serves `/uploads/${storagePath}` instead of signed URLs for private Supabase Storage buckets, and `deleteMeeting` in `lib/db.ts` does not remove uploaded audio from Storage.
- **Legacy model identifier:** `lib/summarize.ts` targets `gemini-1.5-flash`.
- **Minor housekeeping:** `package.json` name is still `meeting-summary-app`, `AGENTS.md` contains default Next.js boilerplate, and no `LICENSE` file is committed.
