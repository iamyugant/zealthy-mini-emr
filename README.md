# Zealthy Mini-EMR and Patient Portal

A database-backed full-stack application built for the Zealthy engineering exercise. Providers can manage patients, recurring appointments, and prescriptions from `/admin`; patients can sign in at `/` and review their care schedule in a protected portal.

## Live Demo

**Live URL:** https://zealthy-mini-emr-production.up.railway.app

| Surface | Path | Sign-in |
| --- | --- | --- |
| Mini-EMR (provider) | [`/admin`](https://zealthy-mini-emr-production.up.railway.app/admin) | No sign-in required |
| Patient portal | [`/`](https://zealthy-mini-emr-production.up.railway.app/) | Seeded credentials below |

Seeded demo patients (both share the same password):

| Name | Email | Password |
| --- | --- | --- |
| Mark Johnson | `mark@some-email-provider.net` | `Password123!` |
| Lisa Smith | `lisa@some-email-provider.net` | `Password123!` |

## Demo credentials

- Email: `mark@some-email-provider.net`
- Password: `Password123!`

Lisa Smith uses the same seeded password. New patients can sign in with the password entered by the provider during creation.

## Features

### Mini-EMR (`/admin`)

- Patient directory with at-a-glance appointment and prescription counts
- Create and update patient records, including portal passwords
- Full appointment CRUD with provider, first date/time, weekly/biweekly/monthly recurrence, notes, and optional series end
- Full prescription CRUD using the supplied medication/dosage lists, quantity, refill date, monthly/quarterly recurrence, instructions, and optional series end
- Responsive, keyboard-accessible forms and confirmation before destructive actions

### Patient portal (`/` and `/portal`)

- Email/password login with hashed passwords and an HTTP-only signed session cookie
- Dashboard showing appointments and refills due in the next seven days
- Basic patient information summary
- Expanded appointment occurrences for the next three months
- Prescription details and all refill dates for the next three months

## Technical approach

- **Frontend and backend:** Next.js App Router, React, TypeScript
- **Database:** SQLite through `better-sqlite3`, with schema migration and idempotent seed on first start
- **Validation:** Zod at every write endpoint
- **Authentication:** bcrypt password hashes and signed, HTTP-only, same-site cookies
- **Testing:** Vitest coverage for recurring schedules and recurrence end dates
- **Deployment:** Docker-ready for a Node host with a persistent volume

The supplied historical dates remain unchanged in storage. The recurrence engine expands those source records relative to the current date, so recurring appointments and refills continue to appear in the seven-day and three-month views. One-time events stay bounded to their original dates.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:3000`. The database is created automatically at `data/zealthy.db`.

## Quality checks

```bash
npm run check
```

This runs linting, recurrence tests, and a production build.

## Deployment notes

Set a strong `SESSION_SECRET` and point `DATABASE_PATH` to durable storage, for example `/data/zealthy.db`. The included Dockerfile is suitable for Render, Fly.io, Railway, AWS, Azure, or any container host. Mount a persistent volume at `/data` to retain writes across releases.

SQLite keeps the exercise easy to run and review while satisfying the database requirement. For horizontally scaled production use, the repository layer in `lib/db.ts` can be replaced with Postgres without changing the route or component contracts.

## API surface

- `POST /api/auth/login`, `POST /api/auth/logout`
- `POST /api/admin/patients`, `PUT /api/admin/patients/:id`
- `POST /api/admin/patients/:id/appointments`
- `PUT|DELETE /api/admin/patients/:id/appointments/:appointmentId`
- `POST /api/admin/patients/:id/prescriptions`
- `PUT|DELETE /api/admin/patients/:id/prescriptions/:prescriptionId`
- `GET /api/health`

The exercise intentionally leaves `/admin` unauthenticated. In a real EMR, provider authentication, authorization, audit logging, encryption policy, and compliance controls would be mandatory before handling protected health information.
