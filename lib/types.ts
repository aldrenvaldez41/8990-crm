export interface AppConfig {
  agents: string[]
  admins: string[]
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

export interface Lead {
  id: number
  dateAdded: Date
  fullName: string
  mobile: string
  fbProfile: string | null
  source: string
  campaign: string | null
  project: string
  workArea: string | null
  rentingNow: boolean
  budgetRange: string | null
  budgetMonthly: number | null
  buyingTimeline: string
  leadScore: number
  status: string
  lastContactDate: Date | null
  nextFollowUpDate: Date | null
  preferredContact: string | null
  notes: string | null
  assignedTo: string
  outcome: string | null
  createdAt: Date
  updatedAt: Date
}

export interface Activity {
  id: number
  date: Date
  leadId: number
  agent: string
  activityType: string
  summary: string | null
  nextStep: string | null
  createdAt: Date
}

export interface Commission {
  id: number
  leadId: number | null
  leadName: string
  project: string
  unitPrice: number
  commissionPct: number
  expectedCommission: number
  status: string
  dateReceived: Date | null
  agent: string
  notes: string | null
  createdAt: Date
}
