# Fixes applied to job-portal (vs. WAF-II Unit-4 Project 9 brief)

1. Resumes were saved to local disk (./uploads) -> breaks on Vercel. Now Vercel Blob (managed storage); DB stores only the reference (lib/storage.ts).
2. Removed app/employer/applications/[id]/resume/route.ts: any employer could download ANY resume (no ownership check) and it was an API route inside a page folder.
3. GET /api/applications returned ALL applications to every employer -> now only applications for the employer's own jobs.
4. POST /api/applications had no authentication -> now requires a logged-in job seeker, stores applicant_id, one application per job (409), resume reference validated, resume mandatory.
5. lib/db.ts ignored DATABASE_URL and had no SSL -> uses DATABASE_URL (+SSL) with DB_* fallback; pool reused.
6. /login used useSearchParams() without <Suspense> -> `next build` FAILED. Fixed.
7. middleware.ts -> proxy.ts (Next 16 convention); /jobs/[id]/apply now protected; added server-side app/employer/layout.tsx check.
8. Jobs list / job details are now Server Components reading PostgreSQL (brief: "server-rendered from the database"); filters (keyword/location/type) work server-side; unknown id -> not-found UI.
9. Home page showed hard-coded fake jobs linking to non-existent IDs and a dead Login button -> shows latest real jobs, working search and Login link.
10. Removed public /api/db-test route.
11. Added schema.sql (tables were missing), .env.example, README, proper page title; employment type validated; register validates email and handles duplicate race.
12. .gitignore: ignore /uploads and keep .env.example.
