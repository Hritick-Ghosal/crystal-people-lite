# Crystal People (Lite)

Monthly performance check-ins for a 20-person team.

**Stack:** React (Vite) · Supabase (Postgres) · Groq free AI API (Llama 3.3 70B) · Vercel (hosting + one serverless function)

## Demo logins (password for all: `crystal123`)
- Manager: `manager@crystal.com`
- Employees: `aarav@crystal.com`, `diya@crystal.com`, `rohan@crystal.com` ... (20 in `src/users.js`)

## Features
- **Manager:** score 1-5 on Output quality, Attendance, Teamwork + comment; see who is pending this month; edit a month's review.
- **Employee:** timeline of monthly scores and feedback.
- **AI (3 uses, all grounded in real data):**
  1. *Check feedback* - flags when the comment contradicts the scores and suggests more specific wording.
  2. *Trend summary* - plain-English summary of the last 3 months, with improvement actions for low scorers.
  3. *Ask about the team* - HR questions such as "Who hasn't been reviewed this month?"

## Setup
1. Supabase: create a project, run `supabase/schema.sql` in the SQL Editor.
2. Groq: create a free key at console.groq.com/keys.
3. `cp .env.example .env`, fill in the values.
4. `npm install` then `npm run dev`.

## Deploy (Vercel)
Import the GitHub repo, add the 3 env vars from `.env.example`, deploy.

## Notes
- The Groq key lives only in `api/ai.js` (server side), never in the browser.
- Logins are hardcoded as the brief allows; RLS policies are open for the prototype. Production would use Supabase Auth with per-user policies.
