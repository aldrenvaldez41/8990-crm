import { Suspense } from 'react'
import FormWizard from './FormWizard'

export const metadata = {
  title: 'Find Your Dream Home — 8990 Housing',
  description: 'Express your interest in Urban Deca / 8990 Housing projects.',
}

export default function FormPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-blue-700 flex items-center justify-center">
        <div className="text-white/50 text-sm">Loading...</div>
      </div>
    }>
      <FormWizard />
    </Suspense>
  )
}
