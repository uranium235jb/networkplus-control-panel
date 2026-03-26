# Network+ Control Panel

Production-oriented CompTIA Network+ (N10-009) study control panel built with Next.js App Router, TypeScript, Tailwind CSS, shadcn-style UI components, Supabase/Postgres, Recharts, and date-fns.

## What is included

- Dashboard with:
  - sections completed vs total
  - practice tests completed vs total
  - planned hours vs completed hours
  - next recommended section by `study_order`
  - today's tasks and next 7 days
  - weakest objective IDs
  - readiness trend
  - progress by domain weight
- Sections view with filters, status updates, notes, and completion date logging
- Study Plan view with a sprint calendar, agenda view, task status updates, notes, and rescheduling
- Practice Tests view with canonical 7-test list and attempt logging
- Weak Areas view with objective-level logging and ranked miss tracking
- Settings page with seed-file presence checks and import instructions
- Seed import script for the provided SQL, CSV, and JSON sources

## Root seed files

The app expects these files in the project root:

- `networkplus_codex_schema.sql`
- `networkplus_codex_sections.csv`
- `networkplus_codex_practice_tests.csv`
- `networkplus_codex_domain_weights.csv`
- `networkplus_codex_context.json`
- `networkplus_codex_plan_config.json`
- `networkplus_codex_day_by_day_study_plan.csv`
- `networkplus_codex_study_plan_tasks.csv`
- `networkplus_codex_build_brief.md`

`networkplus_codex_readme.md` was not provided in the seed package. This `README.md` replaces it for local setup and implementation notes.

## Minimal schema additions

The provided `networkplus_codex_schema.sql` remains the source of truth for canonical study data. Two small extension tables were added in [`supabase/app_extensions.sql`](/C:/Users/jesse/OneDrive/Documents/New%20project/supabase/app_extensions.sql):

- `section_progress`
  - needed because the seed schema does not store per-section status, completion date, or personal notes
- `practice_test_attempts`
  - needed because the seed schema defines the canonical test bank but not per-attempt history

## Environment

Create `.env.local` from [`.env.example`](/C:/Users/jesse/OneDrive/Documents/New%20project/.env.example):

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
DATABASE_URL=
```

Notes:

- `DATABASE_URL` is used by the import script to run the schema and seed data directly against Postgres.
- `SUPABASE_SERVICE_ROLE_KEY` is used server-side for admin reads and writes in local development.
- If Supabase environment variables are missing, the app falls back to local seed-file reads for a read-only preview of the plan.

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Seed the database:

```bash
npm run seed
```

3. Start the app:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## Import behavior

The seed workflow is implemented in [`scripts/import-seed.ts`](/C:/Users/jesse/OneDrive/Documents/New%20project/scripts/import-seed.ts) and runs in this order:

1. Apply `networkplus_codex_schema.sql`
2. Apply `supabase/app_extensions.sql`
3. Import `exam_domains`
4. Import `course_sections`
5. Import `practice_tests`
6. Create one `study_plans` row from `networkplus_codex_plan_config.json`
7. Import `study_plan_days`
8. Import `study_plan_tasks`
9. Seed default `section_progress` rows

## Mapping notes

- `study_plan_tasks.ref_id` values like `SEC-2` are mapped back to `course_sections.section_number`
- `practice_test` tasks map `ref_id` to `practice_tests.test_id`
- CSV `status_default` maps directly to `study_plan_tasks.status`
- Domain and section metrics derive from the canonical tables and any logged progress overlays

## Main app files

- [`app/dashboard/page.tsx`](/C:/Users/jesse/OneDrive/Documents/New%20project/app/dashboard/page.tsx)
- [`app/sections/page.tsx`](/C:/Users/jesse/OneDrive/Documents/New%20project/app/sections/page.tsx)
- [`app/study-plan/page.tsx`](/C:/Users/jesse/OneDrive/Documents/New%20project/app/study-plan/page.tsx)
- [`app/practice-tests/page.tsx`](/C:/Users/jesse/OneDrive/Documents/New%20project/app/practice-tests/page.tsx)
- [`app/weak-areas/page.tsx`](/C:/Users/jesse/OneDrive/Documents/New%20project/app/weak-areas/page.tsx)
- [`app/settings/page.tsx`](/C:/Users/jesse/OneDrive/Documents/New%20project/app/settings/page.tsx)
- [`lib/data/repository.ts`](/C:/Users/jesse/OneDrive/Documents/New%20project/lib/data/repository.ts)
- [`app/actions.ts`](/C:/Users/jesse/OneDrive/Documents/New%20project/app/actions.ts)

## Assumptions

- Plan start: 2026-03-23
- Plan end: 2026-04-19
- Time zone: America/Chicago
- Hours/week assumption: 22
- Must Master sections remain front-loaded
- All 7 practice tests remain in the final stretch

## Remaining notes

- Writes require a configured Supabase/Postgres backend.
- The read-only fallback makes it possible to review the seeded plan before wiring credentials.
