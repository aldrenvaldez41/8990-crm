# DECA 8990 CRM Web App — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the DECA 8990 CRM as a Next.js 14 web app on a Hostinger VPS, replacing the Excel workbook with live dashboards, a full leads masterlist, activity logging, commission tracking, and reporting.

**Architecture:** Next.js 14 App Router for routing and rendering; API routes provide REST CRUD over SQLite via Prisma; all page components are `"use client"` and fetch from the API on mount; dropdown values are read from `/data/config.json` via a config API route; lead score is computed server-side on every Lead create/update.

**Tech Stack:** Next.js 14 (App Router), TypeScript, SQLite via Prisma ORM, Tailwind CSS, shadcn/ui, Recharts, React Hook Form + Zod, Vitest for unit tests, PM2 + Nginx for deployment.

---

## File Map

```
app/
  layout.tsx                        root layout — wraps everything in AppShell
  globals.css                       Tailwind base styles
  page.tsx                          Dashboard page (client component)
  leads/page.tsx                    Leads masterlist page
  activity/page.tsx                 Activity log page
  commissions/page.tsx              Commission tracker page
  analytics/page.tsx                Analytics page
  reports/page.tsx                  Reports page
  settings/page.tsx                 Settings / config editor page
  api/
    leads/route.ts                  GET (list + filter), POST (create)
    leads/[id]/route.ts             GET (single), PUT (update), DELETE
    activities/route.ts             GET (list + filter), POST (create)
    activities/[id]/route.ts        PUT, DELETE
    commissions/route.ts            GET (list), POST (create)
    commissions/[id]/route.ts       PUT, DELETE
    dashboard/route.ts              GET — aggregated KPIs for dashboard
    analytics/route.ts              GET — source + project breakdown
    config/route.ts                 GET config.json, PUT update config.json

components/
  layout/
    Sidebar.tsx                     nav sidebar with 7 links, active highlighting
    AppShell.tsx                    flex wrapper: sidebar + main content area
  leads/
    LeadsTable.tsx                  sortable table with status row colours + 🔥 badge
    LeadModal.tsx                   add/edit lead modal (all 18 fields)
    ActivityLogModal.tsx            quick "log activity" modal, pre-fills leadId
  activity/
    ActivityTable.tsx               activity log table with filters
    ActivityModal.tsx               add activity modal (lead selector dropdown)
  commissions/
    CommissionsTable.tsx            commissions table + summary totals row
    CommissionModal.tsx             add/edit commission modal
  dashboard/
    KpiCards.tsx                    row of 5 metric cards
    FunnelChart.tsx                 Recharts BarChart showing status funnel
    AgentTable.tsx                  Aldren vs Cherry side-by-side comparison
    WeeklySparkline.tsx             Recharts LineChart of new leads last 7 days
  analytics/
    BreakdownTable.tsx              reusable table (source or project breakdown)
    BreakdownChart.tsx              reusable Recharts BarChart
  reports/
    MonthlyReport.tsx               manual ad-spend inputs + auto CRM metrics
    WeeklyReport.tsx                weekly scorecard + 30-day follow-up list

lib/
  prisma.ts                         Prisma client singleton
  leadScore.ts                      pure function: calculateLeadScore(input)
  config.ts                         readConfig() / writeConfig() helpers
  schemas.ts                        Zod schemas for Lead, Activity, Commission
  types.ts                          shared TypeScript types (AppConfig, etc.)

prisma/
  schema.prisma                     Lead, Activity, Commission models
  seed.ts                           3 sample leads + activities

data/
  config.json                       agents, projects, dropdowns, budgetThreshold
  crm.db                            SQLite file (created by Prisma migrate)

tests/
  setup.ts                          Vitest global setup
  lib/
    leadScore.test.ts               unit tests for calculateLeadScore
    config.test.ts                  unit tests for readConfig / writeConfig

vitest.config.ts
.env
```

---

### Task 1: Project Scaffold & Test Setup

**Files:**
- Create: entire Next.js project via `create-next-app`
- Create: `vitest.config.ts`
- Create: `tests/setup.ts`
- Create: `.env`

- [ ] **Step 1: Scaffold Next.js project**

Run from `C:\Users\aldre\Downloads\DECA 8990\DECA 8990`:

```bash
npx create-next-app@14 . --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*" --yes
```

Expected output ends with: `Success! Created your Next.js app`

- [ ] **Step 2: Install additional dependencies**

```bash
npm install prisma @prisma/client react-hook-form zod @hookform/resolvers recharts date-fns
npm install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom tsx
```

- [ ] **Step 3: Install shadcn/ui**

```bash
npx shadcn-ui@latest init --yes
```

When prompted: style = **Default**, base colour = **Slate**, CSS variables = **Yes**.

Then add all required components:

```bash
npx shadcn-ui@latest add button input label select textarea badge card table tabs dialog separator
```

- [ ] **Step 4: Create `.env`**

```env
DATABASE_URL="file:../data/crm.db"
```

- [ ] **Step 5: Create `vitest.config.ts`**

```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
  },
  resolve: {
    alias: { '@': resolve(__dirname, '.') },
  },
})
```

- [ ] **Step 6: Create `tests/setup.ts`**

```typescript
import '@testing-library/jest-dom'
```

- [ ] **Step 7: Add test script to `package.json`**

In `package.json`, add inside the `"scripts"` block:

```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 8: Verify dev server starts**

```bash
npm run dev
```

Expected: `ready - started server on 0.0.0.0:3000`. Open `http://localhost:3000` — should show the default Next.js welcome page. Stop with Ctrl+C.

- [ ] **Step 9: Commit**

```bash
git init
git add .
git commit -m "feat: scaffold Next.js 14 project with Tailwind, shadcn/ui, Vitest"
```

---

### Task 2: Database Schema, Migrations & Seed Data

**Files:**
- Create: `prisma/schema.prisma`
- Create: `prisma/seed.ts`
- Create: `data/config.json`
- Create: `lib/prisma.ts`

- [ ] **Step 1: Initialise Prisma**

```bash
npx prisma init --datasource-provider sqlite
```

Expected: creates `prisma/schema.prisma` and `.env` (`.env` already exists — Prisma will skip or merge).

- [ ] **Step 2: Write `prisma/schema.prisma`**

Replace the entire file:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model Lead {
  id               Int       @id @default(autoincrement())
  dateAdded        DateTime  @default(now())
  fullName         String
  mobile           String
  fbProfile        String?
  source           String
  campaign         String?
  project          String
  workArea         String?
  rentingNow       Boolean   @default(false)
  budgetRange      String?
  budgetMonthly    Int?
  buyingTimeline   String
  leadScore        Int       @default(0)
  status           String    @default("New")
  lastContactDate  DateTime?
  nextFollowUpDate DateTime?
  preferredContact String?
  notes            String?
  assignedTo       String
  outcome          String?
  createdAt        DateTime  @default(now())
  updatedAt        DateTime  @updatedAt

  activities   Activity[]
  commissions  Commission[]
}

model Activity {
  id           Int      @id @default(autoincrement())
  date         DateTime @default(now())
  leadId       Int
  lead         Lead     @relation(fields: [leadId], references: [id], onDelete: Cascade)
  agent        String
  activityType String
  summary      String?
  nextStep     String?
  createdAt    DateTime @default(now())
}

model Commission {
  id                 Int       @id @default(autoincrement())
  leadId             Int?
  lead               Lead?     @relation(fields: [leadId], references: [id], onDelete: SetNull)
  leadName           String
  project            String
  unitPrice          Float
  commissionPct      Float
  expectedCommission Float
  status             String    @default("Expected")
  dateReceived       DateTime?
  agent              String
  notes              String?
  createdAt          DateTime  @default(now())
}
```

- [ ] **Step 3: Create `data/` directory and run migration**

```bash
mkdir -p data
npx prisma migrate dev --name init
```

Expected: `Your database is now in sync with your schema.` — creates `data/crm.db`.

- [ ] **Step 4: Create `data/config.json`**

```json
{
  "agents": ["Aldren", "Cherry"],
  "projects": [
    "Batangas - Bayanihan Town",
    "Batangas City - Urban Deca Homes",
    "Cavite & Muntinlupa - Urban Deca Homes",
    "Edsa Mandaluyong - Urban Deca Tower",
    "Marilao Bulacan - Urban Deca Homes",
    "Meycauayan Bulacan - Deca Homes",
    "Ortigas Pasig - Urban Deca Homes",
    "Cubao Quezon City - Urban Deca Tower"
  ],
  "sources": ["Meta Ads", "Organic FB", "Referral", "TikTok", "Walk-in", "Groups"],
  "statuses": ["New", "Contacted", "Warm", "Viewing Set", "Viewing Done", "Reserved", "Lost"],
  "buyingTimelines": ["30 Days", "60 Days", "90 Days", "Exploring"],
  "preferredContacts": ["Call", "Messenger", "SMS", "WhatsApp"],
  "outcomes": ["Won", "Lost", "Pending"],
  "activityTypes": ["Call", "Message", "Viewing", "Site Visit", "Reservation", "Other"],
  "commissionStatuses": ["Expected", "Received", "Forfeited"],
  "budgetThreshold": 15000
}
```

- [ ] **Step 5: Add seed script to `package.json`**

Add inside the top-level `package.json` object (not inside `scripts`):

```json
"prisma": {
  "seed": "tsx prisma/seed.ts"
}
```

- [ ] **Step 6: Create `prisma/seed.ts`**

```typescript
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const lead1 = await prisma.lead.create({
    data: {
      fullName: 'Maria Santos',
      mobile: '09171234567',
      fbProfile: 'facebook.com/mariasantos',
      source: 'Meta Ads',
      campaign: 'April Promo',
      project: 'Edsa Mandaluyong - Urban Deca Tower',
      workArea: 'Mandaluyong',
      rentingNow: true,
      budgetMonthly: 18000,
      buyingTimeline: '30 Days',
      leadScore: 80,
      status: 'Viewing Set',
      nextFollowUpDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      preferredContact: 'Messenger',
      notes: 'Very interested, preferred Tower A',
      assignedTo: 'Aldren',
      outcome: 'Pending',
    },
  })

  const lead2 = await prisma.lead.create({
    data: {
      fullName: 'Jose Reyes',
      mobile: '09281234567',
      source: 'Referral',
      project: 'Cavite & Muntinlupa - Urban Deca Homes',
      workArea: 'Muntinlupa',
      rentingNow: false,
      budgetMonthly: 12000,
      buyingTimeline: '60 Days',
      leadScore: 20,
      status: 'Contacted',
      nextFollowUpDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      preferredContact: 'Call',
      notes: 'Still comparing options',
      assignedTo: 'Cherry',
      outcome: 'Pending',
    },
  })

  const lead3 = await prisma.lead.create({
    data: {
      fullName: 'Ana Cruz',
      mobile: '09091234567',
      source: 'TikTok',
      project: 'Marilao Bulacan - Urban Deca Homes',
      workArea: 'Bulacan',
      rentingNow: true,
      budgetMonthly: 16000,
      buyingTimeline: '90 Days',
      leadScore: 15,
      status: 'New',
      preferredContact: 'SMS',
      assignedTo: 'Aldren',
      outcome: 'Pending',
    },
  })

  await prisma.activity.createMany({
    data: [
      {
        leadId: lead1.id,
        agent: 'Aldren',
        activityType: 'Call',
        summary: 'Confirmed viewing schedule for Saturday',
        nextStep: 'Send location pin',
      },
      {
        leadId: lead1.id,
        agent: 'Aldren',
        activityType: 'Message',
        summary: 'Sent project brochure via Messenger',
        nextStep: 'Follow up after viewing',
      },
    ],
  })

  await prisma.commission.create({
    data: {
      leadId: lead1.id,
      leadName: 'Maria Santos',
      project: 'Edsa Mandaluyong - Urban Deca Tower',
      unitPrice: 2500000,
      commissionPct: 5,
      expectedCommission: 125000,
      status: 'Expected',
      agent: 'Aldren',
    },
  })

  console.log('Seed complete: 3 leads, 2 activities, 1 commission')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
```

- [ ] **Step 7: Create `lib/prisma.ts`**

```typescript
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

- [ ] **Step 8: Run seed**

```bash
npx prisma db seed
```

Expected: `Seed complete: 3 leads, 2 activities, 1 commission`

- [ ] **Step 9: Verify seed in Prisma Studio**

```bash
npx prisma studio
```

Open `http://localhost:5555` — confirm 3 Leads, 2 Activities, 1 Commission. Close studio.

- [ ] **Step 10: Commit**

```bash
git add prisma/ data/ lib/prisma.ts .env
git commit -m "feat: add Prisma schema, SQLite DB, seed data, config.json"
```

---

### Task 3: Config System

**Files:**
- Create: `lib/types.ts`
- Create: `lib/config.ts`
- Create: `tests/lib/config.test.ts`
- Create: `app/api/config/route.ts`

- [ ] **Step 1: Create `lib/types.ts`**

```typescript
export interface AppConfig {
  agents: string[]
  projects: string[]
  sources: string[]
  statuses: string[]
  buyingTimelines: string[]
  preferredContacts: string[]
  outcomes: string[]
  activityTypes: string[]
  commissionStatuses: string[]
  budgetThreshold: number
}
```

- [ ] **Step 2: Write the failing test — `tests/lib/config.test.ts`**

```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { readConfig, writeConfig } from '@/lib/config'
import fs from 'fs'
import path from 'path'

const CONFIG_PATH = path.join(process.cwd(), 'data', 'config.json')
const BACKUP_PATH = CONFIG_PATH + '.bak'

beforeEach(() => {
  if (fs.existsSync(CONFIG_PATH)) {
    fs.copyFileSync(CONFIG_PATH, BACKUP_PATH)
  }
})

afterEach(() => {
  if (fs.existsSync(BACKUP_PATH)) {
    fs.copyFileSync(BACKUP_PATH, CONFIG_PATH)
    fs.unlinkSync(BACKUP_PATH)
  }
})

describe('readConfig', () => {
  it('returns parsed config with all required keys', async () => {
    const config = await readConfig()
    expect(config.agents).toEqual(['Aldren', 'Cherry'])
    expect(config.budgetThreshold).toBe(15000)
    expect(config.projects).toHaveLength(8)
  })
})

describe('writeConfig', () => {
  it('persists changes to config.json', async () => {
    const config = await readConfig()
    config.budgetThreshold = 20000
    await writeConfig(config)
    const updated = await readConfig()
    expect(updated.budgetThreshold).toBe(20000)
  })
})
```

- [ ] **Step 3: Run test — verify it fails**

```bash
npm test -- tests/lib/config.test.ts
```

Expected: FAIL — `Cannot find module '@/lib/config'`

- [ ] **Step 4: Implement `lib/config.ts`**

```typescript
import fs from 'fs/promises'
import path from 'path'
import type { AppConfig } from './types'

const CONFIG_PATH = path.join(process.cwd(), 'data', 'config.json')

export async function readConfig(): Promise<AppConfig> {
  const raw = await fs.readFile(CONFIG_PATH, 'utf-8')
  return JSON.parse(raw) as AppConfig
}

export async function writeConfig(config: AppConfig): Promise<void> {
  await fs.writeFile(CONFIG_PATH, JSON.stringify(config, null, 2), 'utf-8')
}
```

- [ ] **Step 5: Run test — verify it passes**

```bash
npm test -- tests/lib/config.test.ts
```

Expected: PASS — 2 tests pass

- [ ] **Step 6: Create `app/api/config/route.ts`**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { readConfig, writeConfig } from '@/lib/config'

export async function GET() {
  const config = await readConfig()
  return NextResponse.json(config)
}

export async function PUT(request: NextRequest) {
  const body = await request.json()
  await writeConfig(body)
  return NextResponse.json({ ok: true })
}
```

- [ ] **Step 7: Commit**

```bash
git add lib/types.ts lib/config.ts tests/lib/config.test.ts app/api/config/
git commit -m "feat: add config system with readConfig/writeConfig and API route"
```

---

### Task 4: Lead Score Utility (TDD)

**Files:**
- Create: `lib/leadScore.ts`
- Create: `tests/lib/leadScore.test.ts`

- [ ] **Step 1: Write the failing test — `tests/lib/leadScore.test.ts`**

```typescript
import { describe, it, expect } from 'vitest'
import { calculateLeadScore } from '@/lib/leadScore'

describe('calculateLeadScore', () => {
  it('scores 0 for a cold lead with no activities', () => {
    expect(calculateLeadScore({
      buyingTimeline: 'Exploring',
      budgetMonthly: null,
      status: 'New',
      activityCount: 0,
      budgetThreshold: 15000,
    })).toBe(0)
  })

  it('adds 30 for 30 Days timeline', () => {
    expect(calculateLeadScore({
      buyingTimeline: '30 Days',
      budgetMonthly: null,
      status: 'New',
      activityCount: 0,
      budgetThreshold: 15000,
    })).toBe(30)
  })

  it('adds 20 for 60 Days timeline', () => {
    expect(calculateLeadScore({
      buyingTimeline: '60 Days',
      budgetMonthly: null,
      status: 'New',
      activityCount: 0,
      budgetThreshold: 15000,
    })).toBe(20)
  })

  it('adds 15 when budgetMonthly meets threshold', () => {
    expect(calculateLeadScore({
      buyingTimeline: 'Exploring',
      budgetMonthly: 15000,
      status: 'New',
      activityCount: 0,
      budgetThreshold: 15000,
    })).toBe(15)
  })

  it('does not add budget points when below threshold', () => {
    expect(calculateLeadScore({
      buyingTimeline: 'Exploring',
      budgetMonthly: 14999,
      status: 'New',
      activityCount: 0,
      budgetThreshold: 15000,
    })).toBe(0)
  })

  it('adds 20 for Viewing Set status', () => {
    expect(calculateLeadScore({
      buyingTimeline: 'Exploring',
      budgetMonthly: null,
      status: 'Viewing Set',
      activityCount: 0,
      budgetThreshold: 15000,
    })).toBe(20)
  })

  it('adds 20 for Viewing Done status', () => {
    expect(calculateLeadScore({
      buyingTimeline: 'Exploring',
      budgetMonthly: null,
      status: 'Viewing Done',
      activityCount: 0,
      budgetThreshold: 15000,
    })).toBe(20)
  })

  it('adds 15 when activity count >= 2', () => {
    expect(calculateLeadScore({
      buyingTimeline: 'Exploring',
      budgetMonthly: null,
      status: 'New',
      activityCount: 2,
      budgetThreshold: 15000,
    })).toBe(15)
  })

  it('does not add activity points when count is 1', () => {
    expect(calculateLeadScore({
      buyingTimeline: 'Exploring',
      budgetMonthly: null,
      status: 'New',
      activityCount: 1,
      budgetThreshold: 15000,
    })).toBe(0)
  })

  it('caps score at 100', () => {
    expect(calculateLeadScore({
      buyingTimeline: '30 Days',
      budgetMonthly: 20000,
      status: 'Viewing Done',
      activityCount: 3,
      budgetThreshold: 15000,
    })).toBe(80)
  })

  it('computes 80 for a hot lead: 30-day + above-budget + viewing done + 2+ activities', () => {
    expect(calculateLeadScore({
      buyingTimeline: '30 Days',
      budgetMonthly: 18000,
      status: 'Viewing Set',
      activityCount: 2,
      budgetThreshold: 15000,
    })).toBe(80)
  })
})
```

- [ ] **Step 2: Run test — verify it fails**

```bash
npm test -- tests/lib/leadScore.test.ts
```

Expected: FAIL — `Cannot find module '@/lib/leadScore'`

- [ ] **Step 3: Implement `lib/leadScore.ts`**

```typescript
export interface LeadScoreInput {
  buyingTimeline: string
  budgetMonthly: number | null
  status: string
  activityCount: number
  budgetThreshold: number
}

export function calculateLeadScore(input: LeadScoreInput): number {
  let score = 0

  if (input.buyingTimeline === '30 Days') score += 30
  else if (input.buyingTimeline === '60 Days') score += 20

  if (input.budgetMonthly !== null && input.budgetMonthly >= input.budgetThreshold) score += 15

  if (input.status === 'Viewing Set' || input.status === 'Viewing Done') score += 20

  if (input.activityCount >= 2) score += 15

  return Math.min(score, 100)
}
```

- [ ] **Step 4: Run test — verify it passes**

```bash
npm test -- tests/lib/leadScore.test.ts
```

Expected: PASS — 11 tests pass

- [ ] **Step 5: Run all tests**

```bash
npm test
```

Expected: PASS — all tests pass (config + leadScore)

- [ ] **Step 6: Commit**

```bash
git add lib/leadScore.ts tests/lib/leadScore.test.ts
git commit -m "feat: add calculateLeadScore with full unit test coverage"
```

---

### Task 5: Zod Schemas

**Files:**
- Create: `lib/schemas.ts`

- [ ] **Step 1: Create `lib/schemas.ts`**

```typescript
import { z } from 'zod'

export const leadCreateSchema = z.object({
  fullName: z.string().min(1),
  mobile: z.string().min(1),
  fbProfile: z.string().optional(),
  source: z.string().min(1),
  campaign: z.string().optional(),
  project: z.string().min(1),
  workArea: z.string().optional(),
  rentingNow: z.boolean().default(false),
  budgetRange: z.string().optional(),
  budgetMonthly: z.number().int().positive().optional().nullable(),
  buyingTimeline: z.string().min(1),
  status: z.string().default('New'),
  lastContactDate: z.string().datetime().optional().nullable(),
  nextFollowUpDate: z.string().datetime().optional().nullable(),
  preferredContact: z.string().optional(),
  notes: z.string().optional(),
  assignedTo: z.string().min(1),
  outcome: z.string().optional(),
})

export const leadUpdateSchema = leadCreateSchema.partial()

export const activityCreateSchema = z.object({
  leadId: z.number().int().positive(),
  agent: z.string().min(1),
  activityType: z.string().min(1),
  summary: z.string().optional(),
  nextStep: z.string().optional(),
  date: z.string().datetime().optional(),
})

export const activityUpdateSchema = activityCreateSchema.partial()

export const commissionCreateSchema = z.object({
  leadId: z.number().int().positive().optional().nullable(),
  leadName: z.string().min(1),
  project: z.string().min(1),
  unitPrice: z.number().positive(),
  commissionPct: z.number().positive(),
  expectedCommission: z.number().positive(),
  status: z.string().default('Expected'),
  dateReceived: z.string().datetime().optional().nullable(),
  agent: z.string().min(1),
  notes: z.string().optional(),
})

export const commissionUpdateSchema = commissionCreateSchema.partial()
```

- [ ] **Step 2: Commit**

```bash
git add lib/schemas.ts
git commit -m "feat: add Zod validation schemas for Lead, Activity, Commission"
```

---

### Task 6: Layout & Sidebar

**Files:**
- Create: `components/layout/Sidebar.tsx`
- Create: `components/layout/AppShell.tsx`
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`

- [ ] **Step 1: Create `components/layout/Sidebar.tsx`**

```typescript
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/',             label: 'Dashboard'    },
  { href: '/leads',        label: 'Leads'        },
  { href: '/activity',     label: 'Activity'     },
  { href: '/commissions',  label: 'Commissions'  },
  { href: '/analytics',    label: 'Analytics'    },
  { href: '/reports',      label: 'Reports'      },
  { href: '/settings',     label: 'Settings'     },
]

export function Sidebar() {
  const pathname = usePathname()
  return (
    <aside className="w-56 shrink-0 border-r bg-white h-screen sticky top-0 flex flex-col">
      <div className="px-6 py-5 border-b">
        <p className="font-bold text-sm text-gray-900 leading-tight">DECA 8990</p>
        <p className="text-xs text-gray-500">CRM</p>
      </div>
      <nav className="flex-1 py-4 px-3 space-y-1">
        {NAV.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'block rounded-md px-3 py-2 text-sm font-medium transition-colors',
              pathname === href
                ? 'bg-slate-900 text-white'
                : 'text-gray-700 hover:bg-gray-100'
            )}
          >
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  )
}
```

- [ ] **Step 2: Create `components/layout/AppShell.tsx`**

```typescript
import { Sidebar } from './Sidebar'

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-6 overflow-auto">{children}</main>
    </div>
  )
}
```

- [ ] **Step 3: Update `app/layout.tsx`**

Replace the entire file:

```typescript
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { AppShell } from '@/components/layout/AppShell'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'DECA 8990 CRM',
  description: 'Real estate CRM for Urban Deca / 8990 Holdings',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  )
}
```

- [ ] **Step 4: Start dev server and check sidebar**

```bash
npm run dev
```

Open `http://localhost:3000` — should see a sidebar on the left with 7 navigation links. All 7 links should render. Stop with Ctrl+C.

- [ ] **Step 5: Commit**

```bash
git add components/layout/ app/layout.tsx
git commit -m "feat: add sidebar navigation and AppShell layout"
```

---

### Task 7: Leads API Routes

**Files:**
- Create: `app/api/leads/route.ts`
- Create: `app/api/leads/[id]/route.ts`

- [ ] **Step 1: Create `app/api/leads/route.ts`**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { calculateLeadScore } from '@/lib/leadScore'
import { readConfig } from '@/lib/config'
import { leadCreateSchema } from '@/lib/schemas'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const status     = searchParams.get('status')
  const project    = searchParams.get('project')
  const assignedTo = searchParams.get('assignedTo')
  const source     = searchParams.get('source')
  const tab        = searchParams.get('tab') // 'all' | 'dueToday' | 'hot'

  const where: Record<string, unknown> = {}
  if (status)     where.status     = status
  if (project)    where.project    = project
  if (assignedTo) where.assignedTo = assignedTo
  if (source)     where.source     = source

  if (tab === 'dueToday') {
    const today    = new Date(); today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1)
    where.nextFollowUpDate = { gte: today, lt: tomorrow }
  }
  if (tab === 'hot') {
    where.leadScore = { gte: 70 }
  }

  const leads = await prisma.lead.findMany({
    where,
    include: { _count: { select: { activities: true } } },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(leads)
}

export async function POST(request: NextRequest) {
  const body   = await request.json()
  const parsed = leadCreateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const config = await readConfig()
  const score  = calculateLeadScore({
    buyingTimeline: parsed.data.buyingTimeline,
    budgetMonthly:  parsed.data.budgetMonthly ?? null,
    status:         parsed.data.status ?? 'New',
    activityCount:  0,
    budgetThreshold: config.budgetThreshold,
  })

  const lead = await prisma.lead.create({
    data: { ...parsed.data, leadScore: score },
  })
  return NextResponse.json(lead, { status: 201 })
}
```

- [ ] **Step 2: Create `app/api/leads/[id]/route.ts`**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { calculateLeadScore } from '@/lib/leadScore'
import { readConfig } from '@/lib/config'
import { leadUpdateSchema } from '@/lib/schemas'

type Params = { params: { id: string } }

export async function GET(_req: NextRequest, { params }: Params) {
  const id   = parseInt(params.id)
  const lead = await prisma.lead.findUnique({
    where: { id },
    include: { activities: { orderBy: { date: 'desc' } }, commissions: true },
  })
  if (!lead) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(lead)
}

export async function PUT(request: NextRequest, { params }: Params) {
  const id     = parseInt(params.id)
  const body   = await request.json()
  const parsed = leadUpdateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const config        = await readConfig()
  const activityCount = await prisma.activity.count({ where: { leadId: id } })
  const existing      = await prisma.lead.findUnique({ where: { id } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const merged = { ...existing, ...parsed.data }
  const score  = calculateLeadScore({
    buyingTimeline:  merged.buyingTimeline,
    budgetMonthly:   merged.budgetMonthly ?? null,
    status:          merged.status,
    activityCount,
    budgetThreshold: config.budgetThreshold,
  })

  const lead = await prisma.lead.update({
    where: { id },
    data:  { ...parsed.data, leadScore: score },
  })
  return NextResponse.json(lead)
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const id = parseInt(params.id)
  await prisma.lead.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
```

- [ ] **Step 3: Start dev server and test with curl**

```bash
npm run dev
```

In a second terminal:

```bash
curl http://localhost:3000/api/leads
```

Expected: JSON array with 3 seeded leads.

```bash
curl http://localhost:3000/api/leads?tab=hot
```

Expected: JSON array with Maria Santos (leadScore=80).

Stop dev server.

- [ ] **Step 4: Commit**

```bash
git add app/api/leads/
git commit -m "feat: add leads API routes (GET, POST, PUT, DELETE)"
```

---

### Task 8: Activity & Commission API Routes

**Files:**
- Create: `app/api/activities/route.ts`
- Create: `app/api/activities/[id]/route.ts`
- Create: `app/api/commissions/route.ts`
- Create: `app/api/commissions/[id]/route.ts`

- [ ] **Step 1: Create `app/api/activities/route.ts`**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { calculateLeadScore } from '@/lib/leadScore'
import { readConfig } from '@/lib/config'
import { activityCreateSchema } from '@/lib/schemas'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const agent        = searchParams.get('agent')
  const activityType = searchParams.get('activityType')
  const leadId       = searchParams.get('leadId')
  const dateFrom     = searchParams.get('dateFrom')
  const dateTo       = searchParams.get('dateTo')

  const where: Record<string, unknown> = {}
  if (agent)        where.agent        = agent
  if (activityType) where.activityType = activityType
  if (leadId)       where.leadId       = parseInt(leadId)
  if (dateFrom || dateTo) {
    where.date = {}
    if (dateFrom) (where.date as Record<string, unknown>).gte = new Date(dateFrom)
    if (dateTo)   (where.date as Record<string, unknown>).lte = new Date(dateTo)
  }

  const activities = await prisma.activity.findMany({
    where,
    include: { lead: { select: { fullName: true } } },
    orderBy: { date: 'desc' },
  })
  return NextResponse.json(activities)
}

export async function POST(request: NextRequest) {
  const body   = await request.json()
  const parsed = activityCreateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const activity = await prisma.activity.create({ data: parsed.data })

  // Recalculate lead score now that activity count may have changed
  const config        = await readConfig()
  const activityCount = await prisma.activity.count({ where: { leadId: parsed.data.leadId } })
  const lead          = await prisma.lead.findUnique({ where: { id: parsed.data.leadId } })
  if (lead) {
    const score = calculateLeadScore({
      buyingTimeline:  lead.buyingTimeline,
      budgetMonthly:   lead.budgetMonthly ?? null,
      status:          lead.status,
      activityCount,
      budgetThreshold: config.budgetThreshold,
    })
    await prisma.lead.update({ where: { id: lead.id }, data: { leadScore: score } })
  }

  return NextResponse.json(activity, { status: 201 })
}
```

- [ ] **Step 2: Create `app/api/activities/[id]/route.ts`**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { activityUpdateSchema } from '@/lib/schemas'

type Params = { params: { id: string } }

export async function PUT(request: NextRequest, { params }: Params) {
  const id     = parseInt(params.id)
  const body   = await request.json()
  const parsed = activityUpdateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }
  const activity = await prisma.activity.update({ where: { id }, data: parsed.data })
  return NextResponse.json(activity)
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const id = parseInt(params.id)
  await prisma.activity.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
```

- [ ] **Step 3: Create `app/api/commissions/route.ts`**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { commissionCreateSchema } from '@/lib/schemas'

export async function GET() {
  const commissions = await prisma.commission.findMany({
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(commissions)
}

export async function POST(request: NextRequest) {
  const body   = await request.json()
  const parsed = commissionCreateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }
  const commission = await prisma.commission.create({ data: parsed.data })
  return NextResponse.json(commission, { status: 201 })
}
```

- [ ] **Step 4: Create `app/api/commissions/[id]/route.ts`**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { commissionUpdateSchema } from '@/lib/schemas'

type Params = { params: { id: string } }

export async function PUT(request: NextRequest, { params }: Params) {
  const id     = parseInt(params.id)
  const body   = await request.json()
  const parsed = commissionUpdateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }
  const commission = await prisma.commission.update({ where: { id }, data: parsed.data })
  return NextResponse.json(commission)
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const id = parseInt(params.id)
  await prisma.commission.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
```

- [ ] **Step 5: Start dev server and smoke-test**

```bash
npm run dev
```

In a second terminal:

```bash
curl http://localhost:3000/api/activities
```

Expected: JSON array with 2 seeded activities including `lead.fullName: "Maria Santos"`.

```bash
curl http://localhost:3000/api/commissions
```

Expected: JSON array with 1 seeded commission (expectedCommission: 125000).

Stop dev server.

- [ ] **Step 6: Commit**

```bash
git add app/api/activities/ app/api/commissions/
git commit -m "feat: add activities and commissions API routes"
```

---

### Task 9: Dashboard API Route & Page

**Files:**
- Create: `app/api/dashboard/route.ts`
- Create: `components/dashboard/KpiCards.tsx`
- Create: `components/dashboard/FunnelChart.tsx`
- Create: `components/dashboard/AgentTable.tsx`
- Create: `components/dashboard/WeeklySparkline.tsx`
- Modify: `app/page.tsx`

- [ ] **Step 1: Create `app/api/dashboard/route.ts`**

```typescript
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const today    = new Date(); today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1)

  const [
    totalLeads,
    dueToday,
    hotLeads,
    reservations,
    lost,
    funnelGroups,
    agentLeads,
    agentReservations,
    weeklyRaw,
  ] = await Promise.all([
    prisma.lead.count(),
    prisma.lead.count({ where: { nextFollowUpDate: { gte: today, lt: tomorrow } } }),
    prisma.lead.count({ where: { leadScore: { gte: 70 } } }),
    prisma.lead.count({ where: { status: 'Reserved' } }),
    prisma.lead.count({ where: { status: 'Lost' } }),
    prisma.lead.groupBy({ by: ['status'], _count: { id: true } }),
    prisma.lead.groupBy({ by: ['assignedTo'], _count: { id: true } }),
    prisma.lead.groupBy({
      by: ['assignedTo'],
      where: { status: 'Reserved' },
      _count: { id: true },
    }),
    // new leads per day for last 7 days — fetch raw leads and group in JS
    prisma.lead.findMany({
      where: { createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } },
      select: { createdAt: true },
    }),
  ])

  const FUNNEL_STATUSES = ['New', 'Contacted', 'Warm', 'Viewing Set', 'Viewing Done', 'Reserved']
  const funnel = FUNNEL_STATUSES.map(s => ({
    status: s,
    count: funnelGroups.find(g => g.status === s)?._count.id ?? 0,
  }))

  // Build weekly sparkline: count per day label "Mon", "Tue" etc.
  const weekly: Record<string, number> = {}
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today); d.setDate(d.getDate() - i)
    weekly[d.toLocaleDateString('en-US', { weekday: 'short' })] = 0
  }
  weeklyRaw.forEach(l => {
    const label = new Date(l.createdAt).toLocaleDateString('en-US', { weekday: 'short' })
    if (label in weekly) weekly[label]++
  })
  const weeklyData = Object.entries(weekly).map(([day, count]) => ({ day, count }))

  // Per-agent stats
  const agents = ['Aldren', 'Cherry']
  const agentStats = agents.map(agent => {
    const leads       = agentLeads.find(g => g.assignedTo === agent)?._count.id ?? 0
    const resCount    = agentReservations.find(g => g.assignedTo === agent)?._count.id ?? 0
    const conversion  = leads > 0 ? Math.round((resCount / leads) * 100) : 0
    return { agent, leads, reservations: resCount, conversion }
  })

  return NextResponse.json({
    kpi: { totalLeads, dueToday, hotLeads, reservations, lost },
    funnel,
    agentStats,
    weeklyData,
  })
}
```

- [ ] **Step 2: Create `components/dashboard/KpiCards.tsx`**

```typescript
interface KpiCardsProps {
  totalLeads: number
  dueToday: number
  hotLeads: number
  reservations: number
  lost: number
}

export function KpiCards({ totalLeads, dueToday, hotLeads, reservations, lost }: KpiCardsProps) {
  const cards = [
    { label: 'Total Leads',   value: totalLeads,   color: 'text-slate-800'  },
    { label: 'Due Today',     value: dueToday,     color: 'text-orange-600' },
    { label: 'Hot Leads',     value: hotLeads,     color: 'text-red-600'    },
    { label: 'Reservations',  value: reservations, color: 'text-green-600'  },
    { label: 'Lost',          value: lost,         color: 'text-gray-500'   },
  ]
  return (
    <div className="grid grid-cols-5 gap-4">
      {cards.map(c => (
        <div key={c.label} className="bg-white rounded-lg border p-4">
          <p className="text-xs text-gray-500 mb-1">{c.label}</p>
          <p className={`text-3xl font-bold ${c.color}`}>{c.value}</p>
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 3: Create `components/dashboard/FunnelChart.tsx`**

```typescript
'use client'

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

interface FunnelChartProps {
  data: { status: string; count: number }[]
}

const COLOURS: Record<string, string> = {
  'New':          '#94a3b8',
  'Contacted':    '#60a5fa',
  'Warm':         '#fbbf24',
  'Viewing Set':  '#34d399',
  'Viewing Done': '#10b981',
  'Reserved':     '#059669',
}

export function FunnelChart({ data }: FunnelChartProps) {
  return (
    <div className="bg-white rounded-lg border p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">Pipeline Funnel</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
          <XAxis dataKey="status" tick={{ fontSize: 11 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
          <Tooltip />
          <Bar dataKey="count" radius={[4, 4, 0, 0]}>
            {data.map(entry => (
              <Cell key={entry.status} fill={COLOURS[entry.status] ?? '#94a3b8'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
```

- [ ] **Step 4: Create `components/dashboard/AgentTable.tsx`**

```typescript
interface AgentStat {
  agent: string
  leads: number
  reservations: number
  conversion: number
}

export function AgentTable({ stats }: { stats: AgentStat[] }) {
  return (
    <div className="bg-white rounded-lg border p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">Agent Performance</h3>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-gray-500 border-b">
            <th className="pb-2">Agent</th>
            <th className="pb-2 text-right">Leads</th>
            <th className="pb-2 text-right">Reservations</th>
            <th className="pb-2 text-right">Conversion</th>
          </tr>
        </thead>
        <tbody>
          {stats.map(s => (
            <tr key={s.agent} className="border-b last:border-0">
              <td className="py-2 font-medium">{s.agent}</td>
              <td className="py-2 text-right">{s.leads}</td>
              <td className="py-2 text-right">{s.reservations}</td>
              <td className="py-2 text-right">{s.conversion}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
```

- [ ] **Step 5: Create `components/dashboard/WeeklySparkline.tsx`**

```typescript
'use client'

import { LineChart, Line, XAxis, Tooltip, ResponsiveContainer } from 'recharts'

interface WeeklySparklineProps {
  data: { day: string; count: number }[]
}

export function WeeklySparkline({ data }: WeeklySparklineProps) {
  return (
    <div className="bg-white rounded-lg border p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">New Leads — Last 7 Days</h3>
      <ResponsiveContainer width="100%" height={100}>
        <LineChart data={data}>
          <XAxis dataKey="day" tick={{ fontSize: 11 }} />
          <Tooltip />
          <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
```

- [ ] **Step 6: Update `app/page.tsx`**

```typescript
'use client'

import { useEffect, useState } from 'react'
import { KpiCards } from '@/components/dashboard/KpiCards'
import { FunnelChart } from '@/components/dashboard/FunnelChart'
import { AgentTable } from '@/components/dashboard/AgentTable'
import { WeeklySparkline } from '@/components/dashboard/WeeklySparkline'

interface DashboardData {
  kpi: { totalLeads: number; dueToday: number; hotLeads: number; reservations: number; lost: number }
  funnel: { status: string; count: number }[]
  agentStats: { agent: string; leads: number; reservations: number; conversion: number }[]
  weeklyData: { day: string; count: number }[]
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)

  useEffect(() => {
    fetch('/api/dashboard').then(r => r.json()).then(setData)
  }, [])

  if (!data) return <p className="text-sm text-gray-500">Loading…</p>

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
      <KpiCards {...data.kpi} />
      <div className="grid grid-cols-2 gap-4">
        <FunnelChart data={data.funnel} />
        <div className="space-y-4">
          <AgentTable stats={data.agentStats} />
          <WeeklySparkline data={data.weeklyData} />
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 7: Start dev server and check dashboard**

```bash
npm run dev
```

Open `http://localhost:3000` — verify:
- 5 KPI cards render with numbers from the seed data (Total Leads: 3, Hot Leads: 1, Reservations: 1)
- Funnel bar chart renders
- Agent table shows Aldren and Cherry rows
- Weekly sparkline renders

Stop dev server.

- [ ] **Step 8: Commit**

```bash
git add app/api/dashboard/ components/dashboard/ app/page.tsx
git commit -m "feat: add dashboard page with KPI cards, funnel chart, agent table, sparkline"
```

---

### Task 10: Leads Page — Table, Tabs & Modals

**Files:**
- Create: `components/leads/LeadsTable.tsx`
- Create: `components/leads/LeadModal.tsx`
- Create: `components/leads/ActivityLogModal.tsx`
- Create: `app/leads/page.tsx`

- [ ] **Step 1: Create `components/leads/LeadsTable.tsx`**

```typescript
'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Lead } from '@prisma/client'

function getRowClass(lead: Lead): string {
  if (lead.leadScore >= 70) return 'bg-orange-100'
  switch (lead.status) {
    case 'Reserved':     return 'bg-green-100'
    case 'Warm':         return 'bg-yellow-100'
    case 'Viewing Set':  return 'bg-blue-100'
    case 'Viewing Done': return 'bg-blue-200'
    case 'Lost':         return 'bg-red-100'
    default:             return ''
  }
}

interface LeadsTableProps {
  leads: (Lead & { _count: { activities: number } })[]
  onEdit: (lead: Lead) => void
  onLogActivity: (lead: Lead) => void
}

export function LeadsTable({ leads, onEdit, onLogActivity }: LeadsTableProps) {
  if (leads.length === 0) {
    return <p className="text-sm text-gray-500 py-8 text-center">No leads found.</p>
  }
  return (
    <div className="overflow-x-auto rounded-lg border bg-white">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b">
          <tr>
            {['Name','Mobile','Project','Source','Status','Agent','Timeline','Score','Next Follow-up','Actions'].map(h => (
              <th key={h} className="text-left px-3 py-2 text-xs font-semibold text-gray-600 whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {leads.map(lead => (
            <tr
              key={lead.id}
              className={`border-b last:border-0 cursor-pointer hover:brightness-95 transition-all ${getRowClass(lead)}`}
              onClick={() => onEdit(lead)}
            >
              <td className="px-3 py-2 font-medium whitespace-nowrap">
                {lead.leadScore >= 70 && <span className="mr-1">🔥</span>}
                {lead.fullName}
              </td>
              <td className="px-3 py-2 whitespace-nowrap">{lead.mobile}</td>
              <td className="px-3 py-2 max-w-[160px] truncate">{lead.project}</td>
              <td className="px-3 py-2">{lead.source}</td>
              <td className="px-3 py-2 whitespace-nowrap">
                <Badge variant="outline">{lead.status}</Badge>
              </td>
              <td className="px-3 py-2">{lead.assignedTo}</td>
              <td className="px-3 py-2 whitespace-nowrap">{lead.buyingTimeline}</td>
              <td className="px-3 py-2 font-mono">{lead.leadScore}</td>
              <td className="px-3 py-2 whitespace-nowrap">
                {lead.nextFollowUpDate
                  ? new Date(lead.nextFollowUpDate).toLocaleDateString()
                  : '—'}
              </td>
              <td className="px-3 py-2" onClick={e => e.stopPropagation()}>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => onLogActivity(lead)}
                >
                  Log
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
```

- [ ] **Step 2: Create `components/leads/LeadModal.tsx`**

```typescript
'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { leadCreateSchema } from '@/lib/schemas'
import { z } from 'zod'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { AppConfig } from '@/lib/types'
import type { Lead } from '@prisma/client'

type LeadFormData = z.infer<typeof leadCreateSchema>

interface LeadModalProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
  lead?: Lead | null
  config: AppConfig
}

export function LeadModal({ open, onClose, onSaved, lead, config }: LeadModalProps) {
  const isEdit = !!lead
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<LeadFormData>({
    resolver: zodResolver(leadCreateSchema),
  })

  useEffect(() => {
    if (lead) {
      reset({
        fullName:        lead.fullName,
        mobile:          lead.mobile,
        fbProfile:       lead.fbProfile ?? '',
        source:          lead.source,
        campaign:        lead.campaign ?? '',
        project:         lead.project,
        workArea:        lead.workArea ?? '',
        rentingNow:      lead.rentingNow,
        budgetRange:     lead.budgetRange ?? '',
        budgetMonthly:   lead.budgetMonthly ?? undefined,
        buyingTimeline:  lead.buyingTimeline,
        status:          lead.status,
        lastContactDate:  lead.lastContactDate ? new Date(lead.lastContactDate).toISOString() : undefined,
        nextFollowUpDate: lead.nextFollowUpDate ? new Date(lead.nextFollowUpDate).toISOString() : undefined,
        preferredContact: lead.preferredContact ?? '',
        notes:           lead.notes ?? '',
        assignedTo:      lead.assignedTo,
        outcome:         lead.outcome ?? '',
      })
    } else {
      reset({ status: 'New', rentingNow: false })
    }
  }, [lead, reset])

  async function onSubmit(data: LeadFormData) {
    const url    = isEdit ? `/api/leads/${lead!.id}` : '/api/leads'
    const method = isEdit ? 'PUT' : 'POST'
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    onSaved()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Lead' : 'Add Lead'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4 mt-2">
          <div>
            <Label>Full Name *</Label>
            <Input {...register('fullName')} />
            {errors.fullName && <p className="text-xs text-red-500">{errors.fullName.message}</p>}
          </div>
          <div>
            <Label>Mobile *</Label>
            <Input {...register('mobile')} />
          </div>
          <div>
            <Label>FB Profile</Label>
            <Input {...register('fbProfile')} />
          </div>
          <div>
            <Label>Source *</Label>
            <select {...register('source')} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select source</option>
              {config.sources.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <Label>Campaign</Label>
            <Input {...register('campaign')} />
          </div>
          <div>
            <Label>Project *</Label>
            <select {...register('project')} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select project</option>
              {config.projects.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <Label>Work Area</Label>
            <Input {...register('workArea')} />
          </div>
          <div>
            <Label>Budget Range</Label>
            <Input {...register('budgetRange')} />
          </div>
          <div>
            <Label>Monthly Budget (₱)</Label>
            <Input type="number" {...register('budgetMonthly', { valueAsNumber: true })} />
          </div>
          <div>
            <Label>Buying Timeline *</Label>
            <select {...register('buyingTimeline')} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select timeline</option>
              {config.buyingTimelines.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <Label>Status</Label>
            <select {...register('status')} className="w-full border rounded-md px-3 py-2 text-sm">
              {config.statuses.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <Label>Assigned To *</Label>
            <select {...register('assignedTo')} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select agent</option>
              {config.agents.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div>
            <Label>Preferred Contact</Label>
            <select {...register('preferredContact')} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select</option>
              {config.preferredContacts.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <Label>Outcome</Label>
            <select {...register('outcome')} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select</option>
              {config.outcomes.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
          <div>
            <Label>Last Contact Date</Label>
            <Input type="date" {...register('lastContactDate')} />
          </div>
          <div>
            <Label>Next Follow-up Date</Label>
            <Input type="date" {...register('nextFollowUpDate')} />
          </div>
          <div className="flex items-center gap-2 pt-4">
            <input type="checkbox" id="rentingNow" {...register('rentingNow')} />
            <Label htmlFor="rentingNow">Currently renting?</Label>
          </div>
          <div className="col-span-2">
            <Label>Notes</Label>
            <Textarea {...register('notes')} rows={3} />
          </div>
          <div className="col-span-2 flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Lead'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
```

- [ ] **Step 3: Create `components/leads/ActivityLogModal.tsx`**

```typescript
'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { activityCreateSchema } from '@/lib/schemas'
import { z } from 'zod'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { AppConfig } from '@/lib/types'
import type { Lead } from '@prisma/client'

type ActivityFormData = z.infer<typeof activityCreateSchema>

interface ActivityLogModalProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
  lead: Lead | null
  config: AppConfig
}

export function ActivityLogModal({ open, onClose, onSaved, lead, config }: ActivityLogModalProps) {
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<ActivityFormData>({
    resolver: zodResolver(activityCreateSchema),
  })

  async function onSubmit(data: ActivityFormData) {
    await fetch('/api/activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, leadId: lead!.id }),
    })
    reset()
    onSaved()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Log Activity — {lead?.fullName}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
          <div>
            <Label>Agent *</Label>
            <select {...register('agent')} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select agent</option>
              {config.agents.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div>
            <Label>Activity Type *</Label>
            <select {...register('activityType')} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select type</option>
              {config.activityTypes.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <Label>Summary</Label>
            <Textarea {...register('summary')} rows={2} />
          </div>
          <div>
            <Label>Next Step</Label>
            <Textarea {...register('nextStep')} rows={2} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : 'Log Activity'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
```

- [ ] **Step 4: Create `app/leads/page.tsx`**

```typescript
'use client'

import { useEffect, useState, useCallback } from 'react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { LeadsTable } from '@/components/leads/LeadsTable'
import { LeadModal } from '@/components/leads/LeadModal'
import { ActivityLogModal } from '@/components/leads/ActivityLogModal'
import type { AppConfig } from '@/lib/types'
import type { Lead } from '@prisma/client'

type LeadWithCount = Lead & { _count: { activities: number } }

export default function LeadsPage() {
  const [leads, setLeads]           = useState<LeadWithCount[]>([])
  const [config, setConfig]         = useState<AppConfig | null>(null)
  const [tab, setTab]               = useState('all')
  const [statusFilter, setStatus]   = useState('')
  const [projectFilter, setProject] = useState('')
  const [agentFilter, setAgent]     = useState('')
  const [sourceFilter, setSource]   = useState('')
  const [showAddLead, setShowAddLead]           = useState(false)
  const [editLead, setEditLead]                 = useState<Lead | null>(null)
  const [activityLead, setActivityLead]         = useState<Lead | null>(null)

  const loadLeads = useCallback(() => {
    const params = new URLSearchParams()
    if (tab !== 'all') params.set('tab', tab)
    if (statusFilter)  params.set('status',     statusFilter)
    if (projectFilter) params.set('project',    projectFilter)
    if (agentFilter)   params.set('assignedTo', agentFilter)
    if (sourceFilter)  params.set('source',     sourceFilter)
    fetch(`/api/leads?${params}`).then(r => r.json()).then(setLeads)
  }, [tab, statusFilter, projectFilter, agentFilter, sourceFilter])

  useEffect(() => {
    fetch('/api/config').then(r => r.json()).then(setConfig)
  }, [])

  useEffect(() => { loadLeads() }, [loadLeads])

  if (!config) return <p className="text-sm text-gray-500">Loading…</p>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Leads</h1>
        <Button onClick={() => setShowAddLead(true)}>+ Add Lead</Button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <select value={statusFilter} onChange={e => setStatus(e.target.value)}
          className="border rounded px-2 py-1 text-sm">
          <option value="">All Statuses</option>
          {config.statuses.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={projectFilter} onChange={e => setProject(e.target.value)}
          className="border rounded px-2 py-1 text-sm">
          <option value="">All Projects</option>
          {config.projects.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        <select value={agentFilter} onChange={e => setAgent(e.target.value)}
          className="border rounded px-2 py-1 text-sm">
          <option value="">All Agents</option>
          {config.agents.map(a => <option key={a} value={a}>{a}</option>)}
        </select>
        <select value={sourceFilter} onChange={e => setSource(e.target.value)}
          className="border rounded px-2 py-1 text-sm">
          <option value="">All Sources</option>
          {config.sources.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="all">All Leads</TabsTrigger>
          <TabsTrigger value="dueToday">Due Today</TabsTrigger>
          <TabsTrigger value="hot">🔥 Hot Leads</TabsTrigger>
        </TabsList>
        <TabsContent value={tab} className="mt-4">
          <LeadsTable
            leads={leads}
            onEdit={setEditLead}
            onLogActivity={setActivityLead}
          />
        </TabsContent>
      </Tabs>

      <LeadModal
        open={showAddLead || !!editLead}
        onClose={() => { setShowAddLead(false); setEditLead(null) }}
        onSaved={loadLeads}
        lead={editLead}
        config={config}
      />
      <ActivityLogModal
        open={!!activityLead}
        onClose={() => setActivityLead(null)}
        onSaved={loadLeads}
        lead={activityLead}
        config={config}
      />
    </div>
  )
}
```

- [ ] **Step 5: Start dev server and test leads page**

```bash
npm run dev
```

Open `http://localhost:3000/leads` — verify:
- Table shows 3 seeded leads with colour coding (Maria Santos = orange row + 🔥)
- "Due Today" tab shows leads due today (may be 0 for seed data)
- "Hot Leads" tab shows Maria Santos
- Clicking "+ Add Lead" opens the modal with all fields and dropdowns
- Clicking a row opens the edit modal pre-filled
- Clicking "Log" opens the activity modal

Stop dev server.

- [ ] **Step 6: Commit**

```bash
git add components/leads/ app/leads/
git commit -m "feat: add leads page with table, tabs, filters, add/edit modal, activity log modal"
```

---

### Task 11: Activity Page

**Files:**
- Create: `components/activity/ActivityTable.tsx`
- Create: `components/activity/ActivityModal.tsx`
- Create: `app/activity/page.tsx`

- [ ] **Step 1: Create `components/activity/ActivityTable.tsx`**

```typescript
'use client'

import type { Activity } from '@prisma/client'

type ActivityWithLead = Activity & { lead: { fullName: string } | null }

export function ActivityTable({ activities }: { activities: ActivityWithLead[] }) {
  if (activities.length === 0) {
    return <p className="text-sm text-gray-500 py-8 text-center">No activities found.</p>
  }
  return (
    <div className="overflow-x-auto rounded-lg border bg-white">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 border-b">
          <tr>
            {['Date','Lead','Agent','Type','Summary','Next Step'].map(h => (
              <th key={h} className="text-left px-3 py-2 text-xs font-semibold text-gray-600">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {activities.map(a => (
            <tr key={a.id} className="border-b last:border-0">
              <td className="px-3 py-2 whitespace-nowrap text-gray-500">
                {new Date(a.date).toLocaleDateString()}
              </td>
              <td className="px-3 py-2 font-medium">{a.lead?.fullName ?? '—'}</td>
              <td className="px-3 py-2">{a.agent}</td>
              <td className="px-3 py-2">{a.activityType}</td>
              <td className="px-3 py-2 max-w-[240px] truncate">{a.summary ?? '—'}</td>
              <td className="px-3 py-2 max-w-[240px] truncate">{a.nextStep ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
```

- [ ] **Step 2: Create `components/activity/ActivityModal.tsx`**

```typescript
'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { activityCreateSchema } from '@/lib/schemas'
import { z } from 'zod'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { AppConfig } from '@/lib/types'

type ActivityFormData = z.infer<typeof activityCreateSchema>

interface ActivityModalProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
  config: AppConfig
  leads: { id: number; fullName: string }[]
}

export function ActivityModal({ open, onClose, onSaved, config, leads }: ActivityModalProps) {
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm<ActivityFormData>({
    resolver: zodResolver(activityCreateSchema),
  })

  async function onSubmit(data: ActivityFormData) {
    await fetch('/api/activities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    reset()
    onSaved()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add Activity</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-2">
          <div>
            <Label>Lead *</Label>
            <select {...register('leadId', { valueAsNumber: true })} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select lead</option>
              {leads.map(l => <option key={l.id} value={l.id}>{l.fullName}</option>)}
            </select>
          </div>
          <div>
            <Label>Agent *</Label>
            <select {...register('agent')} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select agent</option>
              {config.agents.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div>
            <Label>Activity Type *</Label>
            <select {...register('activityType')} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select type</option>
              {config.activityTypes.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <Label>Summary</Label>
            <Textarea {...register('summary')} rows={2} />
          </div>
          <div>
            <Label>Next Step</Label>
            <Textarea {...register('nextStep')} rows={2} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : 'Add Activity'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
```

- [ ] **Step 3: Create `app/activity/page.tsx`**

```typescript
'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { ActivityTable } from '@/components/activity/ActivityTable'
import { ActivityModal } from '@/components/activity/ActivityModal'
import type { AppConfig } from '@/lib/types'

export default function ActivityPage() {
  const [activities, setActivities] = useState([])
  const [config, setConfig]         = useState<AppConfig | null>(null)
  const [leads, setLeads]           = useState<{ id: number; fullName: string }[]>([])
  const [agentFilter, setAgent]     = useState('')
  const [typeFilter, setType]       = useState('')
  const [dateFrom, setDateFrom]     = useState('')
  const [dateTo, setDateTo]         = useState('')
  const [showModal, setShowModal]   = useState(false)

  const loadActivities = useCallback(() => {
    const params = new URLSearchParams()
    if (agentFilter) params.set('agent', agentFilter)
    if (typeFilter)  params.set('activityType', typeFilter)
    if (dateFrom)    params.set('dateFrom', dateFrom)
    if (dateTo)      params.set('dateTo', dateTo)
    fetch(`/api/activities?${params}`).then(r => r.json()).then(setActivities)
  }, [agentFilter, typeFilter, dateFrom, dateTo])

  useEffect(() => {
    fetch('/api/config').then(r => r.json()).then(setConfig)
    fetch('/api/leads').then(r => r.json()).then((data) =>
      setLeads(data.map((l: { id: number; fullName: string }) => ({ id: l.id, fullName: l.fullName })))
    )
  }, [])

  useEffect(() => { loadActivities() }, [loadActivities])

  if (!config) return <p className="text-sm text-gray-500">Loading…</p>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Activity Log</h1>
        <Button onClick={() => setShowModal(true)}>+ Add Activity</Button>
      </div>
      <div className="flex gap-2 flex-wrap">
        <select value={agentFilter} onChange={e => setAgent(e.target.value)}
          className="border rounded px-2 py-1 text-sm">
          <option value="">All Agents</option>
          {config.agents.map(a => <option key={a} value={a}>{a}</option>)}
        </select>
        <select value={typeFilter} onChange={e => setType(e.target.value)}
          className="border rounded px-2 py-1 text-sm">
          <option value="">All Types</option>
          {config.activityTypes.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
          className="border rounded px-2 py-1 text-sm" />
        <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
          className="border rounded px-2 py-1 text-sm" />
      </div>
      <ActivityTable activities={activities} />
      <ActivityModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onSaved={loadActivities}
        config={config}
        leads={leads}
      />
    </div>
  )
}
```

- [ ] **Step 4: Start dev server and test activity page**

```bash
npm run dev
```

Open `http://localhost:3000/activity` — verify:
- Table shows 2 seeded activities for Maria Santos
- Agent and type filters render dropdowns from config
- "+ Add Activity" opens modal with lead dropdown showing all 3 seeded leads

Stop dev server.

- [ ] **Step 5: Commit**

```bash
git add components/activity/ app/activity/
git commit -m "feat: add activity log page with table, filters, and add modal"
```

---

### Task 12: Commissions Page

**Files:**
- Create: `components/commissions/CommissionsTable.tsx`
- Create: `components/commissions/CommissionModal.tsx`
- Create: `app/commissions/page.tsx`

- [ ] **Step 1: Create `components/commissions/CommissionsTable.tsx`**

```typescript
'use client'

import type { Commission } from '@prisma/client'

interface CommissionsTableProps {
  commissions: Commission[]
  onEdit: (c: Commission) => void
}

export function CommissionsTable({ commissions, onEdit }: CommissionsTableProps) {
  const totalExpected = commissions.reduce((s, c) => s + c.expectedCommission, 0)
  const totalReceived = commissions
    .filter(c => c.status === 'Received')
    .reduce((s, c) => s + c.expectedCommission, 0)
  const outstanding = totalExpected - totalReceived

  const fmt = (n: number) => `₱${n.toLocaleString()}`

  return (
    <div className="space-y-2">
      <div className="flex gap-4">
        <div className="bg-white border rounded-lg px-4 py-3">
          <p className="text-xs text-gray-500">Total Expected</p>
          <p className="text-lg font-bold text-slate-800">{fmt(totalExpected)}</p>
        </div>
        <div className="bg-white border rounded-lg px-4 py-3">
          <p className="text-xs text-gray-500">Total Received</p>
          <p className="text-lg font-bold text-green-600">{fmt(totalReceived)}</p>
        </div>
        <div className="bg-white border rounded-lg px-4 py-3">
          <p className="text-xs text-gray-500">Outstanding</p>
          <p className="text-lg font-bold text-orange-600">{fmt(outstanding)}</p>
        </div>
      </div>
      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              {['Lead','Project','Unit Price','Commission %','Expected','Status','Date Received','Agent','Notes'].map(h => (
                <th key={h} className="text-left px-3 py-2 text-xs font-semibold text-gray-600 whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {commissions.map(c => (
              <tr key={c.id} className="border-b last:border-0 cursor-pointer hover:bg-gray-50"
                onClick={() => onEdit(c)}>
                <td className="px-3 py-2 font-medium">{c.leadName}</td>
                <td className="px-3 py-2 max-w-[140px] truncate">{c.project}</td>
                <td className="px-3 py-2 whitespace-nowrap">{fmt(c.unitPrice)}</td>
                <td className="px-3 py-2">{c.commissionPct}%</td>
                <td className="px-3 py-2 font-medium whitespace-nowrap">{fmt(c.expectedCommission)}</td>
                <td className="px-3 py-2">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    c.status === 'Received'  ? 'bg-green-100 text-green-700'  :
                    c.status === 'Forfeited' ? 'bg-red-100 text-red-700'     :
                    'bg-yellow-100 text-yellow-700'
                  }`}>{c.status}</span>
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  {c.dateReceived ? new Date(c.dateReceived).toLocaleDateString() : '—'}
                </td>
                <td className="px-3 py-2">{c.agent}</td>
                <td className="px-3 py-2 max-w-[160px] truncate">{c.notes ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create `components/commissions/CommissionModal.tsx`**

```typescript
'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { commissionCreateSchema } from '@/lib/schemas'
import { z } from 'zod'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { AppConfig } from '@/lib/types'
import type { Commission } from '@prisma/client'

type CommissionFormData = z.infer<typeof commissionCreateSchema>

interface CommissionModalProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
  commission?: Commission | null
  config: AppConfig
  leads: { id: number; fullName: string }[]
}

export function CommissionModal({ open, onClose, onSaved, commission, config, leads }: CommissionModalProps) {
  const isEdit = !!commission
  const { register, handleSubmit, reset, watch, setValue, formState: { isSubmitting } } = useForm<CommissionFormData>({
    resolver: zodResolver(commissionCreateSchema),
  })

  const unitPrice     = watch('unitPrice')
  const commissionPct = watch('commissionPct')

  useEffect(() => {
    if (unitPrice && commissionPct) {
      setValue('expectedCommission', parseFloat(((unitPrice * commissionPct) / 100).toFixed(2)))
    }
  }, [unitPrice, commissionPct, setValue])

  useEffect(() => {
    if (commission) {
      reset({
        leadId:             commission.leadId ?? undefined,
        leadName:           commission.leadName,
        project:            commission.project,
        unitPrice:          commission.unitPrice,
        commissionPct:      commission.commissionPct,
        expectedCommission: commission.expectedCommission,
        status:             commission.status,
        dateReceived:       commission.dateReceived ? new Date(commission.dateReceived).toISOString() : undefined,
        agent:              commission.agent,
        notes:              commission.notes ?? '',
      })
    } else {
      reset({ status: 'Expected' })
    }
  }, [commission, reset])

  async function onSubmit(data: CommissionFormData) {
    const url    = isEdit ? `/api/commissions/${commission!.id}` : '/api/commissions'
    const method = isEdit ? 'PUT' : 'POST'
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
    onSaved()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Commission' : 'Add Commission'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-2 gap-4 mt-2">
          <div>
            <Label>Lead (optional)</Label>
            <select {...register('leadId', { valueAsNumber: true })} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">No lead linked</option>
              {leads.map(l => <option key={l.id} value={l.id}>{l.fullName}</option>)}
            </select>
          </div>
          <div>
            <Label>Lead Name *</Label>
            <Input {...register('leadName')} />
          </div>
          <div>
            <Label>Project *</Label>
            <select {...register('project')} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select project</option>
              {config.projects.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <Label>Agent *</Label>
            <select {...register('agent')} className="w-full border rounded-md px-3 py-2 text-sm">
              <option value="">Select agent</option>
              {config.agents.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
          <div>
            <Label>Unit Price (₱) *</Label>
            <Input type="number" step="0.01" {...register('unitPrice', { valueAsNumber: true })} />
          </div>
          <div>
            <Label>Commission % *</Label>
            <Input type="number" step="0.01" {...register('commissionPct', { valueAsNumber: true })} />
          </div>
          <div>
            <Label>Expected Commission (₱)</Label>
            <Input type="number" step="0.01" readOnly
              {...register('expectedCommission', { valueAsNumber: true })}
              className="bg-gray-50" />
          </div>
          <div>
            <Label>Status</Label>
            <select {...register('status')} className="w-full border rounded-md px-3 py-2 text-sm">
              {config.commissionStatuses.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="col-span-2">
            <Label>Date Received</Label>
            <Input type="date" {...register('dateReceived')} />
          </div>
          <div className="col-span-2">
            <Label>Notes</Label>
            <Textarea {...register('notes')} rows={2} />
          </div>
          <div className="col-span-2 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Commission'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
```

- [ ] **Step 3: Create `app/commissions/page.tsx`**

```typescript
'use client'

import { useEffect, useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { CommissionsTable } from '@/components/commissions/CommissionsTable'
import { CommissionModal } from '@/components/commissions/CommissionModal'
import type { AppConfig } from '@/lib/types'
import type { Commission } from '@prisma/client'

export default function CommissionsPage() {
  const [commissions, setCommissions] = useState<Commission[]>([])
  const [config, setConfig]           = useState<AppConfig | null>(null)
  const [leads, setLeads]             = useState<{ id: number; fullName: string }[]>([])
  const [showModal, setShowModal]     = useState(false)
  const [editCommission, setEdit]     = useState<Commission | null>(null)

  const loadCommissions = useCallback(() => {
    fetch('/api/commissions').then(r => r.json()).then(setCommissions)
  }, [])

  useEffect(() => {
    fetch('/api/config').then(r => r.json()).then(setConfig)
    fetch('/api/leads').then(r => r.json()).then((data) =>
      setLeads(data.map((l: { id: number; fullName: string }) => ({ id: l.id, fullName: l.fullName })))
    )
    loadCommissions()
  }, [loadCommissions])

  if (!config) return <p className="text-sm text-gray-500">Loading…</p>

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Commissions</h1>
        <Button onClick={() => setShowModal(true)}>+ Add Commission</Button>
      </div>
      <CommissionsTable commissions={commissions} onEdit={setEdit} />
      <CommissionModal
        open={showModal || !!editCommission}
        onClose={() => { setShowModal(false); setEdit(null) }}
        onSaved={loadCommissions}
        commission={editCommission}
        config={config}
        leads={leads}
      />
    </div>
  )
}
```

- [ ] **Step 4: Start dev server and test commissions page**

```bash
npm run dev
```

Open `http://localhost:3000/commissions` — verify:
- Summary cards show: Total Expected ₱125,000 / Total Received ₱0 / Outstanding ₱125,000
- Table row shows Maria Santos's seeded commission
- "Unit Price" and "Commission %" auto-compute "Expected Commission" in the add modal

Stop dev server.

- [ ] **Step 5: Commit**

```bash
git add components/commissions/ app/commissions/
git commit -m "feat: add commissions page with table, summary totals, and add/edit modal"
```

---

### Task 13: Analytics API Route & Page

**Files:**
- Create: `app/api/analytics/route.ts`
- Create: `components/analytics/BreakdownTable.tsx`
- Create: `components/analytics/BreakdownChart.tsx`
- Create: `app/analytics/page.tsx`

- [ ] **Step 1: Create `app/api/analytics/route.ts`**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const range = searchParams.get('range') ?? 'all' // 'thisMonth' | 'lastMonth' | 'all'

  let dateFilter: { gte?: Date; lt?: Date } | undefined

  if (range === 'thisMonth') {
    const start = new Date(); start.setDate(1); start.setHours(0, 0, 0, 0)
    dateFilter = { gte: start }
  } else if (range === 'lastMonth') {
    const start = new Date(); start.setDate(1); start.setHours(0, 0, 0, 0); start.setMonth(start.getMonth() - 1)
    const end   = new Date(); end.setDate(1); end.setHours(0, 0, 0, 0)
    dateFilter = { gte: start, lt: end }
  }

  const where = dateFilter ? { createdAt: dateFilter } : {}
  const leads = await prisma.lead.findMany({ where, select: {
    source: true, project: true, status: true,
  }})

  function buildBreakdown(key: 'source' | 'project') {
    const groups: Record<string, { total: number; contacted: number; viewingDone: number; reservations: number }> = {}
    for (const l of leads) {
      const k = l[key]
      if (!groups[k]) groups[k] = { total: 0, contacted: 0, viewingDone: 0, reservations: 0 }
      groups[k].total++
      if (['Contacted','Warm','Viewing Set','Viewing Done','Reserved'].includes(l.status)) groups[k].contacted++
      if (l.status === 'Viewing Done') groups[k].viewingDone++
      if (l.status === 'Reserved')     groups[k].reservations++
    }
    return Object.entries(groups).map(([name, g]) => ({
      name,
      total:       g.total,
      contacted:   g.contacted,
      viewingDone: g.viewingDone,
      reservations: g.reservations,
      conversion:  g.total > 0 ? Math.round((g.reservations / g.total) * 100) : 0,
    }))
  }

  return NextResponse.json({
    bySource:  buildBreakdown('source'),
    byProject: buildBreakdown('project'),
  })
}
```

- [ ] **Step 2: Create `components/analytics/BreakdownTable.tsx`**

```typescript
interface Row {
  name: string
  total: number
  contacted: number
  viewingDone: number
  reservations: number
  conversion: number
}

export function BreakdownTable({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <div className="bg-white rounded-lg border p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">{title}</h3>
      <table className="w-full text-sm">
        <thead className="border-b">
          <tr className="text-left text-gray-500">
            <th className="pb-2">Name</th>
            <th className="pb-2 text-right">Total</th>
            <th className="pb-2 text-right">Contacted</th>
            <th className="pb-2 text-right">Viewing Done</th>
            <th className="pb-2 text-right">Reservations</th>
            <th className="pb-2 text-right">Conversion %</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.name} className="border-b last:border-0">
              <td className="py-2 font-medium">{r.name}</td>
              <td className="py-2 text-right">{r.total}</td>
              <td className="py-2 text-right">{r.contacted}</td>
              <td className="py-2 text-right">{r.viewingDone}</td>
              <td className="py-2 text-right">{r.reservations}</td>
              <td className="py-2 text-right font-mono">{r.conversion}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
```

- [ ] **Step 3: Create `components/analytics/BreakdownChart.tsx`**

```typescript
'use client'

import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface BreakdownChartProps {
  title: string
  data: { name: string; total: number; reservations: number }[]
}

export function BreakdownChart({ title, data }: BreakdownChartProps) {
  const chartData = data.map(d => ({ name: d.name.split(' - ')[0], total: d.total, reservations: d.reservations }))
  return (
    <div className="bg-white rounded-lg border p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">{title}</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
          <XAxis dataKey="name" tick={{ fontSize: 10 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
          <Tooltip />
          <Legend />
          <Bar dataKey="total"        fill="#94a3b8" name="Total Leads" radius={[4,4,0,0]} />
          <Bar dataKey="reservations" fill="#059669" name="Reservations" radius={[4,4,0,0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
```

- [ ] **Step 4: Create `app/analytics/page.tsx`**

```typescript
'use client'

import { useEffect, useState, useCallback } from 'react'
import { BreakdownTable } from '@/components/analytics/BreakdownTable'
import { BreakdownChart } from '@/components/analytics/BreakdownChart'

interface AnalyticsData {
  bySource:  { name: string; total: number; contacted: number; viewingDone: number; reservations: number; conversion: number }[]
  byProject: { name: string; total: number; contacted: number; viewingDone: number; reservations: number; conversion: number }[]
}

export default function AnalyticsPage() {
  const [data, setData]   = useState<AnalyticsData | null>(null)
  const [range, setRange] = useState('all')

  const loadData = useCallback(() => {
    fetch(`/api/analytics?range=${range}`).then(r => r.json()).then(setData)
  }, [range])

  useEffect(() => { loadData() }, [loadData])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Analytics</h1>
        <select value={range} onChange={e => setRange(e.target.value)}
          className="border rounded px-2 py-1 text-sm">
          <option value="all">All Time</option>
          <option value="thisMonth">This Month</option>
          <option value="lastMonth">Last Month</option>
        </select>
      </div>
      {!data ? <p className="text-sm text-gray-500">Loading…</p> : (
        <>
          <div className="grid grid-cols-2 gap-4">
            <BreakdownTable title="By Source"  rows={data.bySource} />
            <BreakdownChart title="Source Chart"  data={data.bySource} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <BreakdownTable title="By Project" rows={data.byProject} />
            <BreakdownChart title="Project Chart" data={data.byProject} />
          </div>
        </>
      )}
    </div>
  )
}
```

- [ ] **Step 5: Start dev server and test analytics page**

```bash
npm run dev
```

Open `http://localhost:3000/analytics` — verify:
- 2 table+chart pairs render (By Source, By Project)
- Date range dropdown changes data
- Source table shows "Meta Ads" and "TikTok" and "Referral" rows from seed

Stop dev server.

- [ ] **Step 6: Commit**

```bash
git add app/api/analytics/ components/analytics/ app/analytics/
git commit -m "feat: add analytics page with source and project breakdown tables and charts"
```

---

### Task 14: Reports Page

**Files:**
- Create: `components/reports/MonthlyReport.tsx`
- Create: `components/reports/WeeklyReport.tsx`
- Create: `app/reports/page.tsx`

- [ ] **Step 1: Create `components/reports/MonthlyReport.tsx`**

```typescript
'use client'

import { useState, useEffect } from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface CrmMetrics {
  totalLeads: number
  newLeads: number
  reservations: number
  lost: number
  hotLeads: number
}

export function MonthlyReport() {
  const [adSpend, setAdSpend]         = useState('')
  const [impressions, setImpressions] = useState('')
  const [clicks, setClicks]           = useState('')
  const [leads, setLeads]             = useState('')
  const [metrics, setMetrics]         = useState<CrmMetrics | null>(null)

  useEffect(() => {
    // Fetch this-month CRM data
    const now   = new Date()
    const start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
    fetch(`/api/analytics?range=thisMonth`).then(r => r.json()).then(data => {
      // total from all sources
      const total        = data.bySource.reduce((s: number, r: { total: number }) => s + r.total, 0)
      const reservations = data.bySource.reduce((s: number, r: { reservations: number }) => s + r.reservations, 0)
      setMetrics({ totalLeads: total, newLeads: total, reservations, lost: 0, hotLeads: 0 })
    })
    // Get hot + lost from dashboard
    fetch('/api/dashboard').then(r => r.json()).then(d => {
      setMetrics(prev => prev ? { ...prev, hotLeads: d.kpi.hotLeads, lost: d.kpi.lost } : prev)
    })
  }, [])

  const cpl = adSpend && leads ? `₱${(parseFloat(adSpend) / parseInt(leads)).toFixed(0)}` : '—'

  return (
    <div className="space-y-6">
      <div className="bg-white border rounded-lg p-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Ad Campaign Data (Manual Input)</h2>
        <div className="grid grid-cols-4 gap-4">
          <div>
            <Label>Ad Spend (₱)</Label>
            <Input type="number" value={adSpend} onChange={e => setAdSpend(e.target.value)} placeholder="0" />
          </div>
          <div>
            <Label>Impressions</Label>
            <Input type="number" value={impressions} onChange={e => setImpressions(e.target.value)} placeholder="0" />
          </div>
          <div>
            <Label>Clicks</Label>
            <Input type="number" value={clicks} onChange={e => setClicks(e.target.value)} placeholder="0" />
          </div>
          <div>
            <Label>Leads from Ads</Label>
            <Input type="number" value={leads} onChange={e => setLeads(e.target.value)} placeholder="0" />
          </div>
        </div>
        <div className="mt-4 p-3 bg-gray-50 rounded-md">
          <p className="text-sm text-gray-600">Cost Per Lead: <strong>{cpl}</strong></p>
        </div>
      </div>

      <div className="bg-white border rounded-lg p-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">CRM Metrics — This Month (Auto)</h2>
        {!metrics ? <p className="text-sm text-gray-500">Loading…</p> : (
          <div className="grid grid-cols-5 gap-4">
            {[
              { label: 'Total Leads',   value: metrics.totalLeads   },
              { label: 'Reservations',  value: metrics.reservations },
              { label: 'Hot Leads',     value: metrics.hotLeads     },
              { label: 'Lost',          value: metrics.lost         },
            ].map(c => (
              <div key={c.label} className="bg-gray-50 rounded p-3">
                <p className="text-xs text-gray-500">{c.label}</p>
                <p className="text-2xl font-bold text-slate-800">{c.value}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create `components/reports/WeeklyReport.tsx`**

```typescript
'use client'

import { useEffect, useState } from 'react'
import type { Lead } from '@prisma/client'

export function WeeklyReport() {
  const [upcomingLeads, setUpcomingLeads] = useState<Lead[]>([])
  const [dashData, setDashData]           = useState<{ kpi: { totalLeads: number; hotLeads: number; dueToday: number; reservations: number } } | null>(null)

  useEffect(() => {
    fetch('/api/dashboard').then(r => r.json()).then(setDashData)
    // Leads with nextFollowUpDate in next 30 days
    fetch('/api/leads').then(r => r.json()).then((leads: Lead[]) => {
      const today = new Date(); today.setHours(0, 0, 0, 0)
      const in30  = new Date(today); in30.setDate(in30.getDate() + 30)
      setUpcomingLeads(
        leads
          .filter(l => l.nextFollowUpDate && new Date(l.nextFollowUpDate) >= today && new Date(l.nextFollowUpDate) <= in30)
          .sort((a, b) => new Date(a.nextFollowUpDate!).getTime() - new Date(b.nextFollowUpDate!).getTime())
      )
    })
  }, [])

  return (
    <div className="space-y-6">
      {dashData && (
        <div className="bg-white border rounded-lg p-6">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Pipeline Health (Live)</h2>
          <div className="grid grid-cols-4 gap-4">
            {[
              { label: 'Total Leads',  value: dashData.kpi.totalLeads   },
              { label: 'Hot Leads',    value: dashData.kpi.hotLeads     },
              { label: 'Due Today',    value: dashData.kpi.dueToday     },
              { label: 'Reservations', value: dashData.kpi.reservations },
            ].map(c => (
              <div key={c.label} className="bg-gray-50 rounded p-3">
                <p className="text-xs text-gray-500">{c.label}</p>
                <p className="text-2xl font-bold text-slate-800">{c.value}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white border rounded-lg p-6">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">30-Day Follow-up Calendar</h2>
        {upcomingLeads.length === 0 ? (
          <p className="text-sm text-gray-500">No follow-ups scheduled in the next 30 days.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b">
              <tr className="text-left text-gray-500">
                <th className="pb-2">Date</th>
                <th className="pb-2">Lead</th>
                <th className="pb-2">Agent</th>
                <th className="pb-2">Status</th>
                <th className="pb-2">Project</th>
              </tr>
            </thead>
            <tbody>
              {upcomingLeads.map(l => (
                <tr key={l.id} className="border-b last:border-0">
                  <td className="py-2 font-mono text-sm">
                    {new Date(l.nextFollowUpDate!).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', weekday: 'short' })}
                  </td>
                  <td className="py-2 font-medium">{l.fullName}</td>
                  <td className="py-2">{l.assignedTo}</td>
                  <td className="py-2">{l.status}</td>
                  <td className="py-2 max-w-[160px] truncate">{l.project}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Create `app/reports/page.tsx`**

```typescript
'use client'

import { useState } from 'react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { MonthlyReport } from '@/components/reports/MonthlyReport'
import { WeeklyReport } from '@/components/reports/WeeklyReport'

export default function ReportsPage() {
  const [tab, setTab] = useState('monthly')
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-900">Reports</h1>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="monthly">Monthly</TabsTrigger>
          <TabsTrigger value="weekly">Weekly</TabsTrigger>
        </TabsList>
        <TabsContent value="monthly" className="mt-4"><MonthlyReport /></TabsContent>
        <TabsContent value="weekly"  className="mt-4"><WeeklyReport /></TabsContent>
      </Tabs>
    </div>
  )
}
```

- [ ] **Step 4: Start dev server and test reports page**

```bash
npm run dev
```

Open `http://localhost:3000/reports` — verify:
- Monthly tab: Ad campaign input fields render, CPL auto-calculates when filled
- Monthly tab: CRM Metrics section shows seeded numbers
- Weekly tab: Pipeline Health shows live counts
- Weekly tab: Follow-up table shows Maria Santos (seeded with +2 day follow-up date)

Stop dev server.

- [ ] **Step 5: Commit**

```bash
git add components/reports/ app/reports/
git commit -m "feat: add reports page with monthly scorecard and weekly follow-up calendar"
```

---

### Task 15: Settings Page

**Files:**
- Create: `app/settings/page.tsx`

- [ ] **Step 1: Create `app/settings/page.tsx`**

```typescript
'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { AppConfig } from '@/lib/types'

function EditableList({
  label, items, onChange,
}: { label: string; items: string[]; onChange: (items: string[]) => void }) {
  function update(i: number, val: string) {
    const next = [...items]; next[i] = val; onChange(next)
  }
  function remove(i: number) { onChange(items.filter((_, idx) => idx !== i)) }
  function add()              { onChange([...items, '']) }
  return (
    <div>
      <Label className="mb-1 block">{label}</Label>
      <div className="space-y-1">
        {items.map((item, i) => (
          <div key={i} className="flex gap-2">
            <Input value={item} onChange={e => update(i, e.target.value)} className="flex-1" />
            <Button type="button" variant="outline" size="sm" onClick={() => remove(i)}>✕</Button>
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={add}>+ Add</Button>
      </div>
    </div>
  )
}

export default function SettingsPage() {
  const [config, setConfig]   = useState<AppConfig | null>(null)
  const [saving, setSaving]   = useState(false)
  const [saved, setSaved]     = useState(false)

  useEffect(() => {
    fetch('/api/config').then(r => r.json()).then(setConfig)
  }, [])

  async function handleSave() {
    setSaving(true)
    await fetch('/api/config', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  if (!config) return <p className="text-sm text-gray-500">Loading…</p>

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-xl font-bold text-gray-900">Settings</h1>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
        ⚠️ Changing these values affects dropdowns across the entire app. Existing records are not updated.
      </div>

      <div className="bg-white border rounded-lg p-6 space-y-6">
        <div>
          <Label>Budget Threshold (₱/month)</Label>
          <Input
            type="number"
            value={config.budgetThreshold}
            onChange={e => setConfig({ ...config, budgetThreshold: parseInt(e.target.value) })}
            className="max-w-xs mt-1"
          />
          <p className="text-xs text-gray-500 mt-1">Leads with monthly budget ≥ this value score +15 points.</p>
        </div>

        <EditableList label="Agents" items={config.agents}
          onChange={agents => setConfig({ ...config, agents })} />
        <EditableList label="Projects" items={config.projects}
          onChange={projects => setConfig({ ...config, projects })} />
        <EditableList label="Sources" items={config.sources}
          onChange={sources => setConfig({ ...config, sources })} />

        <div className="pt-2 flex items-center gap-3">
          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save Settings'}
          </Button>
          {saved && <p className="text-sm text-green-600">Saved!</p>}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Start dev server and test settings page**

```bash
npm run dev
```

Open `http://localhost:3000/settings` — verify:
- Budget threshold field shows 15000 and is editable
- Agent list shows Aldren and Cherry with ✕ buttons and "Add" button
- Project list shows all 8 projects
- Clicking "Save Settings" saves and shows "Saved!" confirmation
- After saving and refreshing, changes persist (read from config.json)

Stop dev server.

- [ ] **Step 3: Commit**

```bash
git add app/settings/
git commit -m "feat: add settings page with editable config for agents, projects, sources, budget threshold"
```

---

### Task 16: Final Build Verification

- [ ] **Step 1: Run all unit tests**

```bash
npm test
```

Expected: PASS — all tests in `tests/lib/leadScore.test.ts` and `tests/lib/config.test.ts` pass.

- [ ] **Step 2: Run TypeScript check**

```bash
npx tsc --noEmit
```

Expected: no errors. If errors appear, fix them before proceeding.

- [ ] **Step 3: Run production build**

```bash
npm run build
```

Expected: `Route (app)` table lists all 9 routes, build completes with no errors.

- [ ] **Step 4: Start production server locally and smoke-test all 7 pages**

```bash
npm start
```

Open each page and confirm it loads with data:
- `http://localhost:3000/` — KPI cards, funnel chart
- `http://localhost:3000/leads` — table with 3 seeded leads, 🔥 on Maria Santos
- `http://localhost:3000/activity` — 2 seeded activity rows
- `http://localhost:3000/commissions` — commission row, ₱125,000 expected
- `http://localhost:3000/analytics` — source and project breakdowns
- `http://localhost:3000/reports` — monthly and weekly tabs
- `http://localhost:3000/settings` — editable config fields

Stop server.

- [ ] **Step 5: Commit final state**

```bash
git add .
git commit -m "chore: verify full production build and all pages working"
```

---

### Task 17: VPS Deployment

**Files:**
- Create: `docs/deployment.md` (reference only — steps are inline below)

- [ ] **Step 1: SSH into Hostinger VPS**

From your local machine:

```bash
ssh root@YOUR_VPS_IP
```

Replace `YOUR_VPS_IP` with the IP address shown in your Hostinger control panel.

- [ ] **Step 2: Install nvm and Node.js 20**

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.bashrc
nvm install 20
nvm use 20
node -v
```

Expected: `v20.x.x`

- [ ] **Step 3: Install PM2 globally**

```bash
npm install -g pm2
```

- [ ] **Step 4: Install Nginx**

```bash
apt update && apt install -y nginx
systemctl enable nginx
systemctl start nginx
```

- [ ] **Step 5: Upload the project to the VPS**

Run this from your **local machine** (not the VPS):

```bash
rsync -avz --exclude node_modules --exclude .next --exclude "data/crm.db" \
  "C:/Users/aldre/Downloads/DECA 8990/DECA 8990/" \
  root@YOUR_VPS_IP:/var/www/deca-crm/
```

- [ ] **Step 6: On the VPS — install dependencies and set up DB**

```bash
cd /var/www/deca-crm
npm install
mkdir -p data
npx prisma migrate deploy
npx prisma db seed
```

Expected: `Seed complete: 3 leads, 2 activities, 1 commission`

- [ ] **Step 7: Build and start with PM2**

```bash
npm run build
pm2 start npm --name deca-crm -- start
pm2 save
pm2 startup
```

The `pm2 startup` command will print a command to run — copy and run it to enable PM2 on reboot.

Verify the app is running:

```bash
curl http://localhost:3000/api/dashboard
```

Expected: JSON with KPI data.

- [ ] **Step 8: Configure Nginx reverse proxy**

Create the Nginx site config:

```bash
cat > /etc/nginx/sites-available/deca-crm << 'EOF'
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass         http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header   Upgrade $http_upgrade;
        proxy_set_header   Connection 'upgrade';
        proxy_set_header   Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF
```

Enable and reload:

```bash
ln -sf /etc/nginx/sites-available/deca-crm /etc/nginx/sites-enabled/deca-crm
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx
```

Expected: `nginx: configuration file /etc/nginx/nginx.conf test is successful`

- [ ] **Step 9: Verify the app is accessible**

Open `http://YOUR_VPS_IP` in your browser. You should see the DECA 8990 CRM dashboard.

- [ ] **Step 10: (Optional) Point a domain and set up SSL**

If you have a domain pointed to the VPS IP:

```bash
apt install -y certbot python3-certbot-nginx
certbot --nginx -d yourdomain.com
```

Follow the prompts. Certbot will auto-configure HTTPS and set up auto-renewal.

- [ ] **Step 11: Commit the deployment docs**

```bash
git add docs/
git commit -m "docs: add VPS deployment guide"
```

---

## Deployment Updates (After Initial Setup)

When you make changes and need to redeploy:

```bash
# On local machine:
rsync -avz --exclude node_modules --exclude .next --exclude "data/crm.db" \
  "C:/Users/aldre/Downloads/DECA 8990/DECA 8990/" \
  root@YOUR_VPS_IP:/var/www/deca-crm/

# On VPS:
cd /var/www/deca-crm
npm install
npx prisma migrate deploy
npm run build
pm2 restart deca-crm
```

