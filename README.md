# Network+ Control Panel

A custom CompTIA Network+ (N10-009) study control panel built to organize course sections, day-by-day study planning, practice tests, weak areas, and progress tracking in one place.

## What this project does

This app gives me a central dashboard for managing my Network+ study sprint. It combines:

- course section tracking
- a seeded day-by-day study plan
- practice test logging
- weak-area tracking by objective
- progress and readiness visibility
- Supabase-backed data storage

## Main features

- Dashboard with study overview
- Sections page for tracking progress through all 29 course sections
- Study Plan page for daily tasks and pacing
- Practice Tests page for the 7-test bank
- Weak Areas page for objective-level misses
- Settings page for project configuration
- Seeded data imports for sections, practice tests, domain weights, and study plan

## Tech stack

- Next.js
- TypeScript
- Tailwind CSS
- Supabase
- Recharts

## Project purpose

This project was created to turn a CompTIA Network+ study system into a usable web app instead of relying on scattered notes, spreadsheets, and memory.

## Local setup

1. Clone the repository
2. Install dependencies
3. Configure environment variables
4. Run the database schema in Supabase
5. Run the seed import
6. Start the local development server

## Environment variables

Create a local environment file with the required Supabase values:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `DATABASE_URL`

## Run locally

```bash
npm install
npm run seed
npm run dev
