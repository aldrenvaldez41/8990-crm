-- CreateTable
CREATE TABLE "Lead" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "dateAdded" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fullName" TEXT NOT NULL,
    "mobile" TEXT NOT NULL,
    "fbProfile" TEXT,
    "source" TEXT NOT NULL,
    "campaign" TEXT,
    "project" TEXT NOT NULL,
    "workArea" TEXT,
    "rentingNow" BOOLEAN NOT NULL DEFAULT false,
    "budgetRange" TEXT,
    "budgetMonthly" INTEGER,
    "buyingTimeline" TEXT NOT NULL,
    "leadScore" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'New',
    "lastContactDate" DATETIME,
    "nextFollowUpDate" DATETIME,
    "preferredContact" TEXT,
    "notes" TEXT,
    "assignedTo" TEXT NOT NULL,
    "outcome" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Activity" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "date" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "leadId" INTEGER NOT NULL,
    "agent" TEXT NOT NULL,
    "activityType" TEXT NOT NULL,
    "summary" TEXT,
    "nextStep" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Activity_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Commission" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "leadId" INTEGER,
    "leadName" TEXT NOT NULL,
    "project" TEXT NOT NULL,
    "unitPrice" REAL NOT NULL,
    "commissionPct" REAL NOT NULL,
    "expectedCommission" REAL NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Expected',
    "dateReceived" DATETIME,
    "agent" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Commission_leadId_fkey" FOREIGN KEY ("leadId") REFERENCES "Lead" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
