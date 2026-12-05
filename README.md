# AI Job Agent — public website starter

A Next.js starter for a public, multi-user job application assistant:
- Email/password accounts through Supabase
- Private candidate profile and application tracker (row-level security)
- Job search adapter (JSearch/RapidAPI; demo sample data when not configured)
- AI cover-letter generation through OpenAI
- Manual job URL + description workflow
- No automatic submission, email sending, payment, or document upload

## 1. Requirements
- Node.js 20.9+
- A Supabase project
- An OpenAI API key
- Optional RapidAPI JSearch subscription/key for live job search

## 2. Run locally
```bash
npm install
cp .env.example .env.local
```
Fill in `.env.local`, then run the SQL in `supabase/schema.sql` in the Supabase SQL Editor.

In Supabase Authentication settings, configure your site URL and email redirect URLs. For local development use `http://localhost:3000`.

```bash
npm run dev
```
Open http://localhost:3000.

## 3. Live job search configuration
Set `RAPIDAPI_KEY` and `JSEARCH_HOST=jsearch.p.rapidapi.com`.
The current adapter is an MVP example: it uses a Singapore search-country parameter and should be expanded to map every supported country correctly before public launch. Search results are unverified leads, not proof of visa sponsorship. Verify each employer, job, salary and legal work-permit route independently.

## 4. Deploy
Deploy the repository to Vercel or another Node-compatible host. Add all `.env.local` values as deployment environment variables. Set the production URL in Supabase Auth redirect settings.

## 5. Important before public launch
- Add rate limits and bot protection to AI/search endpoints.
- Add account deletion and privacy/data export workflows.
- Add server-side validation and job-provider country mapping.
- Add a verified employer/sponsorship evidence workflow.
- Add secure file upload only if truly needed; avoid collecting passport/NID by default.
- Add terms, privacy notice, support contact and abuse reporting.
- Review applicable privacy, employment, immigration, and consumer laws.
- Never automatically submit job applications or accept declarations without the user's explicit review and approval. CAPTCHA, OTP, identity checks and employer portal restrictions must remain user-controlled.
- Never promise a visa or job. AI output must be reviewed by the candidate.

## Current MVP limitation
This is a runnable starter, not a deployed live service. Demo job cards are clearly sample data. Live search and AI generation require API keys and configuration.
