# JobConnect – Job Portal (Next.js App Router + PostgreSQL)

Core concepts: **File Uploads**, **Database Operations (PostgreSQL)**, **Protected Routes**.

## Setup
1. `npm install`
2. Copy `.env.example` → `.env.local` and fill in `DATABASE_URL`, `JWT_SECRET` (and `BLOB_READ_WRITE_TOKEN` for Vercel).
3. Run `schema.sql` on your PostgreSQL database.
4. `npm run dev` → http://localhost:3000

## Routes
| Route | Access |
|---|---|
| `/`, `/jobs`, `/jobs/[id]` | public (server-rendered from PostgreSQL) |
| `/jobs/[id]/apply` | logged-in job seeker |
| `/employer/jobs/new`, `/employer/applications` | employer only (proxy.ts + server layout) |
| `POST /api/jobs` | employer only (201 / 400 / 401 / 403) |
| `POST /api/resumes` | job seeker; PDF/DOC/DOCX, ≤ 5 MB, signature checked |
| `POST /api/applications` | job seeker; one application per job (409 on duplicate) |
| `GET /api/applications/[id]/resume` | employer who owns the job only |

## Deploy on Vercel
1. Push to GitHub (never commit `.env.local`).
2. Import the repo in Vercel (Next.js preset).
3. Add env vars: `DATABASE_URL`, `JWT_SECRET`, `BLOB_READ_WRITE_TOKEN` (create a Blob store under Storage).
4. Run `schema.sql` on the hosted database, then deploy and test the production URL.
"# PES1PG25CA432_Sindhu_SB" 
