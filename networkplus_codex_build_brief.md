# Network+ Codex build brief

Use these files as the seed package for a Codex-built control panel:

- `networkplus_codex_schema.sql`
- `networkplus_codex_sections.csv`
- `networkplus_codex_practice_tests.csv`
- `networkplus_codex_domain_weights.csv`
- `networkplus_codex_context.json`
- `networkplus_codex_plan_config.json`
- `networkplus_codex_day_by_day_study_plan.csv`
- `networkplus_codex_study_plan_tasks.csv`

## What to build
Create a simple dashboard with:
1. A section checklist grouped by priority bucket and phase
2. A calendar or agenda view for the study plan
3. A task list for the current day
4. Practice-test tracking with score entry and notes
5. Objective heat map showing repeat weak areas
6. Progress metrics:
   - sections completed / total
   - practice tests completed / total
   - hours completed / planned
   - weakest objective IDs
   - readiness trend over time

## Data model notes
- `course_sections` is the canonical section list
- `practice_tests` is the canonical 7-test bank
- `study_plans`, `study_plan_days`, and `study_plan_tasks` drive the agenda
- `objective_performance` stores weak-area tracking by objective ID
- `progress_events` stores completion data and practice-test scores

## Seeded study-plan assumptions
- Plan start: 2026-03-23
- Plan end: 2026-04-19
- Time zone: America/Chicago
- Hours/week assumption: 22
- Must Master sections are front-loaded before Important sections
- All 7 practice tests are included in the final stretch with review days in between

## Suggested UX
- Left nav: Dashboard, Sections, Calendar, Practice Tests, Weak Areas, Settings
- Status chips: not started / in progress / done / skipped
- Filters: priority bucket, phase, objective ID, task type
- Quick actions: mark complete, log score, add note, reschedule day

## First-pass import flow
1. Run `networkplus_codex_schema.sql`
2. Import the CSV seed files into their matching tables
3. Insert one `study_plans` row using `networkplus_codex_plan_config.json`
4. Import day rows, then task rows
5. Build a small admin page to edit task status and log practice-test scores
