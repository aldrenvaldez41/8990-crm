# DECA 8990 CRM Web App — Design Spec
**Date:** 2026-04-27  
**Status:** Approved — ready for implementation planning  
**Project:** Urban Deca / 8990 Holdings Real Estate CRM  
**Working directory:** `C:\Users\aldre\Downloads\DECA 8990\DECA 8990`

---

## Overview

Rebuild the existing Excel CRM (`03 - SALES FUNNEL/Urban_Deca_CRM_Complete_3.xlsx`) as a full web application hosted on a Hostinger Ubuntu 22.04 VPS. The app serves a 2-person team (Aldren + Cherry) tracking real estate leads across 8 projects under 8990 Holdings.

No authentication in v1 — to be added as a later phase.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Database | SQLite via Prisma ORM |
| Styling | Tailwind CSS |
| Components | shadcn/ui |
| Charts | Recharts |
| Forms | React Hook Form + Zod |
| Process manager | PM2 |
| Reverse proxy | Nginx |
| OS | Ubuntu 22.04 (Hostinger VPS) |

Config values (agent names, projects, budget threshold) stored in `/data/config.json` — not in DB.

---

## Pages & Navigation

Sidebar navigation with 7 links:

| Nav Link | Route | Description |
|---|---|---|
| Dashboard | `/` | KPI cards + funnel chart |
| Leads | `/leads` | Masterlist with tabs: All / Due Today / Hot Leads |
| Activity | `/activity` | Activity log |
| Commissions | `/commissions` | Commission tracker |
| Analytics | `/analytics` | Source + project breakdown charts |
| Reports | `/reports` | Monthly tab + Weekly tab |
| Settings | `/settings` | Config: agents, projects, budget threshold |

---

## Database Schema (Prisma + SQLite)

### Lead
```prisma
model Lead {
  id               Int       @id @default(autoincrement())
  dateAdded        DateTime  @default(now())
  fullName         String
  mobile           String
  fbProfile        String?
  source           String    // dropdown
  campaign         String?
  project          String    // dropdown
  workArea         String?
  rentingNow       Boolean   @default(false)
  budgetRange      String?
  budgetMonthly    Int?      // numeric, used for lead score
  buyingTimeline   String    // dropdown: 30 Days / 60 Days / 90 Days / Exploring
  leadScore        Int       @default(0)  // auto-calculated on save
  status           String    @default("New")  // dropdown
  lastContactDate  DateTime?
  nextFollowUpDate DateTime?
  preferredContact String?   // dropdown
  notes            String?
  assignedTo       String    // dropdown: Aldren / Cherry
  outcome          String?   // dropdown: Won / Lost / Pending
  createdAt        DateTime  @default(now())
  updatedAt        DateTime  @updatedAt

  activities   Activity[]
  commissions  Commission[]
}
```

### Activity
```prisma
model Activity {
  id           Int      @id @default(autoincrement())
  date         DateTime @default(now())
  leadId       Int
  lead         Lead     @relation(fields: [leadId], references: [id])
  agent        String
  activityType String   // dropdown: Call / Message / Viewing / Site Visit / Reservation / Other
  summary      String?
  nextStep     String?
  createdAt    DateTime @default(now())
}
```

### Commission
```prisma
model Commission {
  id                 Int      @id @default(autoincrement())
  leadId             Int?
  lead               Lead?    @relation(fields: [leadId], references: [id])
  leadName           String   // denormalized for display
  project            String
  unitPrice          Float
  commissionPct      Float
  expectedCommission Float    // computed: unitPrice * commissionPct / 100
  status             String   @default("Expected")  // Expected / Received / Forfeited
  dateReceived       DateTime?
  agent              String
  notes              String?
  createdAt          DateTime @default(now())
}
```

---

## Lead Score Logic

Computed server-side (in a shared utility function) every time a Lead is created or updated.

| Condition | Points |
|---|---|
| `buyingTimeline` = "30 Days" | +30 |
| `buyingTimeline` = "60 Days" | +20 |
| `budgetMonthly` ≥ budget threshold (default ₱15,000) | +15 |
| `status` = "Viewing Set" OR "Viewing Done" | +20 |
| Activity count for this lead ≥ 2 | +15 |
| **Max total** | **100** |

Score ≥ 70 → 🔥 "Hot Lead" badge on the Leads table, orange/red row highlight.

---

## Dropdown Lists (from `/data/config.json`)

### Agents
- Aldren
- Cherry

### Projects
- Batangas - Bayanihan Town
- Batangas City - Urban Deca Homes
- Cavite & Muntinlupa - Urban Deca Homes
- Edsa Mandaluyong - Urban Deca Tower
- Marilao Bulacan - Urban Deca Homes
- Meycauayan Bulacan - Deca Homes
- Ortigas Pasig - Urban Deca Homes
- Cubao Quezon City - Urban Deca Tower

### Sources
- Meta Ads
- Organic FB
- Referral
- TikTok
- Walk-in
- Groups

### Status
- New
- Contacted
- Warm
- Viewing Set
- Viewing Done
- Reserved
- Lost

### Buying Timeline
- 30 Days
- 60 Days
- 90 Days
- Exploring

### Preferred Contact
- Call
- Messenger
- SMS
- WhatsApp

### Outcome
- Won
- Lost
- Pending

### Activity Type
- Call
- Message
- Viewing
- Site Visit
- Reservation
- Other

### Commission Status
- Expected
- Received
- Forfeited

---

## Page Specs

### `/` — Dashboard
- KPI cards row: Total Leads · Due Today · Hot Leads · Reservations · Lost
- Funnel chart (Recharts bar): New → Contacted → Warm → Viewing Set → Viewing Done → Reserved
- Per-agent table: Aldren vs Cherry — leads assigned, reservations, conversion %
- Weekly new leads sparkline

### `/leads` — Leads Masterlist
- Three tabs: **All Leads** · **Due Today** (nextFollowUpDate = today) · **Hot Leads** (leadScore ≥ 70)
- Sortable, filterable table (filter by: status, project, assigned agent, source)
- Each row color-coded by status:
  - Reserved → green background
  - Warm → yellow background
  - Viewing Set / Viewing Done → blue background
  - Lost → red background
  - Hot Lead (score ≥ 70) → orange/red row highlight + 🔥 badge
- "Add Lead" button → modal form with all fields + dropdowns
- Row click → Edit Lead modal
- Inline "Log Activity" button per row

### `/activity` — Activity Log
- Full log table: Date · Lead Name · Agent · Type · Summary · Next Step
- Filter by agent, activity type, date range
- "Add Activity" button → modal (lead selector dropdown from existing leads)

### `/commissions` — Commission Tracker
- Table: Lead Name · Project · Unit Price · Commission % · Expected · Status · Date Received · Agent · Notes
- Auto-computes Expected Commission = Unit Price × Commission %
- Summary row: Total Expected · Total Received · Outstanding
- "Add Commission" button → modal

### `/analytics` — Source Analysis
- Table + bar chart: Source → Total Leads · Contacted · Viewing Done · Reservations · Conversion %
- Second table + bar chart: Project → same columns
- Date range filter (this month / last month / all time)

### `/reports` — Monthly + Weekly
- **Monthly tab:** Executive scorecard (manual input fields for ad spend + campaign data) + auto-populated CRM metrics from DB
- **Weekly tab:** Weekly scorecard + lead pipeline health counts (auto from DB) + 30-day follow-up calendar view (leads with nextFollowUpDate in next 30 days)

### `/settings` — Config
- Editable JSON fields: agent names, project list, source list, budget threshold
- Saves to `/data/config.json`
- Warning: "Changing these values affects dropdowns across the entire app"

---

## Status Row Colors

| Status | Tailwind Class |
|---|---|
| Reserved | `bg-green-100` |
| Warm | `bg-yellow-100` |
| Viewing Set | `bg-blue-100` |
| Viewing Done | `bg-blue-200` |
| Lost | `bg-red-100` |
| Hot Lead (score ≥ 70) | `bg-orange-100` + 🔥 badge |
| New / Contacted | default |

---

## VPS Deployment Guide (step-by-step)

To be included in the implementation plan. Steps:
1. SSH into VPS
2. Install Node.js 20 (via nvm)
3. Install PM2 globally
4. Install Nginx
5. Upload/clone the app to `/var/www/deca-crm`
6. Run `npm install` + `npx prisma migrate deploy`
7. Build: `npm run build`
8. Start: `pm2 start npm --name deca-crm -- start`
9. Configure Nginx reverse proxy to port 3000
10. (Optional) Point domain + set up SSL via Certbot

---

## Future Phases (out of scope for v1)

- Authentication (NextAuth.js — username/password per agent)
- CSV/Excel export of Leads table
- Email/SMS follow-up reminders
- Mobile PWA

---

## Existing Excel File

Location: `03 - SALES FUNNEL/Urban_Deca_CRM_Complete_3.xlsx`  
Keep as-is — the web app replaces it but the file is not deleted.  
3 sample leads will be seeded into the SQLite DB for reference.
