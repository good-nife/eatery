@AGENTS.md

# Eatery — Project Handoff

## What this is
A Next.js 16 + Prisma 7 + PostgreSQL web app replacing two linked Excel workbooks used to manage WEF Summer Camp enrollment and snack planning. Built for Liz Jung Kim.

## Stack
- **Next.js 16** (App Router, Server Actions, `params` is a Promise — must be awaited)
- **Prisma 7** with driver adapters — `new PrismaClient({ adapter: new PrismaPg(...) })`, NOT the old `new PrismaClient()`. Generated client is at `src/generated/prisma/client` (gitignored; run `npx prisma generate` after clone).
- **PostgreSQL** — connection string in `DATABASE_URL` env var
- **Tailwind CSS v4**
- **Railway** for hosting — deployed via Dockerfile, see [Deployment](#deployment) below

## What's built
### Enrollment management (`/students`)
- `/students` — searchable/filterable table of all students with week-enrollment badges, allergy flags, medical form status, guardian info
- `/students/new` — add a student (name, birthday, grade, camp group, location, 9 week checkboxes, aftercare, flags, 2 guardians)
- `/students/[id]` — edit a student (same form, pre-populated)
- Delete with confirmation via `DeleteButton` client component

### API
- `POST /api/import` — bulk import from the existing CSV. Expects `{ rows: string[][] }` where each row matches the Overview tab column layout (cols 0–8 = week booleans, 9 = aftercare, 10 = camp#, 11 = camp group, 12 = birthday, 13 = grade, 15 = name, 16 = allergies, 17 = medical form, 18–23 = guardian 1 & 2, 27 = photo, 28 = field trip). **Location defaults to ST_FELIX** because the source spreadsheet encodes location via cell color, not a column.

## Schema
```
Student — campNumber (unique), name, birthday, grade, campGroup, location, allergies, medicalForm, photoPermission, fieldTrip, aftercare, notes
Guardian — studentId, name, email, phone, role (GUARDIAN_1 | GUARDIAN_2 | OTHER)
CampWeek — weekNumber (1–9), startDate, label (e.g. "7/6")
WeekEnrollment — studentId + weekId (unique pair)
```

**Camp weeks for Summer 2026:** 6/29, 7/6, 7/13, 7/20, 7/27, 8/3, 8/10, 8/17, 8/24

## Key files
- `prisma/schema.prisma` — data model
- `prisma/seed.ts` — seeds the 9 CampWeek rows (run once: `npm run db:seed`)
- `prisma.config.ts` (repo root) — Prisma config (reads DATABASE_URL)
- `src/lib/db.ts` — Prisma singleton with PrismaPg adapter
- `src/app/students/` — all enrollment UI and server actions
- `src/app/api/import/route.ts` — CSV import endpoint

## npm scripts
```
npm run dev          # start dev server
npm run db:migrate   # run prisma migrate dev
npm run db:seed      # seed camp weeks
npm run db:studio    # open Prisma Studio
```

## Deployment
Live on Railway, deployed from `main` via `Dockerfile` (Railway auto-detects it; `railway.toml` pins the builder explicitly).

- `package.json` has `"postinstall": "prisma generate"` — runs on every `npm install`/`npm ci`, in any environment. The Dockerfile's `base` stage copies `prisma/` in *before* `npm ci` specifically so this has a schema to generate from.
- Container start command runs `prisma migrate deploy && npm run db:seed && npm start` — migrations and the (idempotent) camp-week seed apply automatically on every deploy.
- The Railway Postgres plugin is attached to the project; the app service's `DATABASE_URL` variable is set to `${{Postgres.DATABASE_URL}}` (a Railway variable reference), not a literal value.
- `prisma/migrations/` is committed — it didn't exist before this was set up, so it was generated once via `prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script` (no live DB was available at the time). Going forward, use `npm run db:migrate` normally to add new migrations.

## What's NOT built yet
1. **Snack schedule** (`/snacks`) — the W/O weekly view for site supervisors
2. **Location field on import** — currently defaults to ST_FELIX; needs a UI affordance to fix after import
3. **Auth** — no login/password yet; fine for internal use but should be added before sharing the URL externally

## Getting started after clone
```bash
npm install
npx prisma generate
# set DATABASE_URL in .env
npm run db:migrate
npm run db:seed
npm run dev
```
