# Aryan Tracker — Candidate Operations & Finance

Next.js 14 application for tracking candidates, PCC/attestation statuses, and finance with role-based access.

## Tech stack

- Next.js 14 (App Router) + TypeScript
- PostgreSQL + Prisma ORM
- NextAuth.js (admin, operator, viewer)
- Tailwind CSS + shadcn-style UI
- Zustand + React Query
- xlsx (Excel) + @react-pdf/renderer (PDF)

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment**

   Copy `.env.example` to `.env` and set:

   - `DATABASE_URL` — PostgreSQL connection string
   - `NEXTAUTH_SECRET` — random secret string
   - `NEXTAUTH_URL` — e.g. `http://localhost:3000`

3. **Database**

   ```bash
   npx prisma migrate dev
   npm run db:seed
   ```

   Migrations include `0_init`, `1_received_money`, and `2_drop_expense`.

4. **Run dev server**

   ```bash
   npm run dev:clean
   ```

   If PowerShell blocks npm (execution policy), use Command Prompt or:

   ```cmd
   npm.cmd run dev:clean
   ```

   Or double-click / run `scripts\start-dev.cmd`.

   Open **http://localhost:3000** (not 3001).

   If you see “missing required error components”, stop all terminals, run `npm run dev:clean` again, and hard-refresh the browser (Ctrl+Shift+R).

   **Stable alternative (recommended on OneDrive folders):**

   ```bash
   npm run build
   npm run start
   ```

## Demo accounts

| Role     | Email                 | Password     |
|----------|-----------------------|--------------|
| Admin    | admin@aryan.local     | admin123     |
| Operator | operator@aryan.local  | operator123  |
| Viewer   | viewer@aryan.local    | viewer123    |

## Features

- Candidate master records with search/filter and bulk status updates
- Aryan, PCC (with conditional reason/reference fields), and attestation workflows
- Multiple attestation PDF uploads per candidate
- **Finance page** (`/finance`): received-money ledger (dated payments with notes)
- **Auto expenses**: Rs. 500 for completed Aryan status and Rs. 500 for completed attestation status (computed from statuses, not stored as line items)
- Dashboard with finance snapshot and passport expiry alerts (90-day window)
- Audit log on status changes
- Excel candidate export and PDF financial summary
- Admin user management (Settings)

## File uploads

PDFs are stored under `public/uploads/{candidateId}/` when `STORAGE_TYPE=local`.
