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
