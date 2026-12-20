# BillTrack

AI bill analyzer for Pakistani utility bills (electricity, gas, water, internet). Upload a bill, see the charges, get possible-issue flags, track spending and ask questions in English or Urdu.

## Features

- Bill reading from PDF or photo, with edit, delete and share
- Possible-issue checks against your earlier bills
- Analytics: monthly and yearly spend, tax and extra charges, per utility
- Assistant (English / Urdu, voice) and complaint letter draft
- Profile settings: name, photo, email, password

## Stack

Next.js (App Router) · Supabase (Auth, Postgres, Storage) · Gemini · Groq · Tailwind · Vercel

## Setup

1. **Supabase:** create a project and run `supabase/migrations/0001_init.sql`, then `0002_storage_policies.sql`, in the SQL Editor.
2. **Auth URLs:** in Authentication → URL Configuration, set the Site URL and add `http://localhost:3000/**` and your deployed URL with `/**` as Redirect URLs.
3. **Env:** copy `.env.example` to `.env` and fill in the keys.
4. **Run:**

```bash
npm install
npm run dev
```

5. **Open:** http://localhost:3000.

## Environment variables

| Name | Source |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API |
| `GEMINI_API_KEY` | Google AI Studio |
| `GROQ_API_KEY` | console.groq.com |

Never commit `.env`. Mark API keys as Secret in Vercel.

## Deploy

Import the repo in Vercel, add the same variables, deploy.

Live Demo: https://billtrack.corelitex.com/
