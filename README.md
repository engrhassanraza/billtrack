# BillTrack

Upload a utility bill (electricity / gas / water / internet), get an itemised breakdown, possible-issue flags, an AI assistant (English / Urdu, with voice) and a complaint draft.

**Stack:** Next.js 16 (App Router, API route handlers as the backend) · Supabase (Postgres, Auth, Storage, RLS) · Gemini (bill reading) · Groq (chat + Whisper speech-to-text) · Recharts · Tailwind v4. Deploys to Vercel with no separate server.

## Routes

| URL | Page | Access |
|---|---|---|
| `/` | Landing | public (signed-in users are sent to `/dashboard`) |
| `/login`, `/signup` | Sign in / Create account (`?next=` returns you to the page you wanted) | public |
| `/auth/callback`, `/auth/reset` | Email-confirm / Google callback, set new password | public |
| `/dashboard` | Overview | signed in |
| `/upload` | Upload a bill | signed in |
| `/bills`, `/bills/[id]` | Bill list, bill details | signed in |
| `/assistant` (`?bill=<id>`) | Urdu / English assistant | signed in |
| `/api/bills/analyze`, `/api/chat`, `/api/stt`, `/api/complaint` | Backend routes (401 if signed out) | signed in |

Dev and start scripts use port **3000** (`http://localhost:3000`).

## 1. Supabase setup (once)

1. Create a project.
2. **SQL Editor** → paste and run `supabase/migrations/0001_init.sql` (creates the `bills` table, RLS policies and the private `bills` storage bucket).
3. **Authentication → Providers**: Email is on by default. For Google sign-in, enable Google and add your OAuth client ID/secret.
4. **Authentication → URL Configuration**: set *Site URL* to your Vercel URL and add these *Redirect URLs*:
   - `http://localhost:3000/auth/callback`
   - `https://<your-app>.vercel.app/auth/callback`
5. While testing, you can turn off *Confirm email* (Authentication → Providers → Email) so sign-up logs in immediately.

## 2. Environment variables

Copy `.env.example` to `.env` (or `.env.local`) and fill in:

| Variable | Where from |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | same page (anon / public key) |
| `GEMINI_API_KEY` | Google AI Studio |
| `GROQ_API_KEY` | console.groq.com |
| `GEMINI_MODEL`, `GROQ_MODEL`, `GROQ_STT_MODEL` | optional overrides |

No service-role key is needed: every query runs as the signed-in user under Row Level Security.

## 3. Run locally

```bash
npm install
npm run dev
```

## 4. Deploy to Vercel

Import the repo, add the same env vars in *Project Settings → Environment Variables*, deploy. Bill files go straight from the browser to Supabase Storage (Vercel's request-body limit never applies); the analyze route has `maxDuration = 60`.

## How a bill is checked

1. Gemini reads the PDF/image and returns structured JSON (only values printed on the bill).
2. `src/lib/verify.ts` does **deterministic** checks: line items vs. total, and change vs. the previous bill of the same utility. The LLM never decides whether a bill is "wrong".
3. Tariff rates are **not yet verified** against official tariffs; the UI says so. Flags are shown as *possible* issues to confirm with the provider.
