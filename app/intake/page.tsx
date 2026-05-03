import { Suspense } from 'react'
import IntakeForm from './IntakeForm'

export const metadata = {
  title: 'Home Inquiry — 8990 Housing',
  description: 'Submit your home inquiry for Urban Deca / 8990 Housing projects.',
}

export default function IntakePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-blue-700 flex items-center justify-center">
        <div className="text-white text-sm">Loading...</div>
      </div>
    }>
      <IntakeForm />
    </Suspense>
  )
}
