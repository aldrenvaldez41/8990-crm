'use client'

import { useSearchParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const formSchema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  mobile: z.string().min(1, 'Mobile number is required'),
  fbProfile: z.string().optional(),
  project: z.string().min(1, 'Please select a project'),
  workArea: z.string().optional(),
  rentingNow: z.boolean().default(false),
  budgetMonthly: z.number().int().positive().optional().nullable(),
  buyingTimeline: z.string().min(1, 'Please select your buying timeline'),
  notes: z.string().optional(),
})

type FormData = z.input<typeof formSchema>

export default function IntakeForm() {
  const searchParams = useSearchParams()
  const source   = searchParams.get('source')   || 'Online Form'
  const agent    = searchParams.get('agent')    || ''
  const campaign = searchParams.get('campaign') || ''
  const projectParam = searchParams.get('project') || ''

  const [projects, setProjects]           = useState<string[]>([])
  const [buyingTimelines, setBuyingTimelines] = useState<string[]>([])
  const [submitted, setSubmitted]         = useState(false)
  const [duplicate, setDuplicate]         = useState(false)
  const [submitError, setSubmitError]     = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: { project: projectParam, rentingNow: false },
  })

  useEffect(() => {
    fetch('/api/config')
      .then((r) => r.json())
      .then((cfg) => {
        setProjects(cfg.projects || [])
        setBuyingTimelines(cfg.buyingTimelines || [])
      })
  }, [])

  async function onSubmit(data: FormData) {
    setSubmitError('')
    try {
      const res = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, source, assignedTo: agent, campaign }),
      })
      if (res.status === 409) {
        setDuplicate(true)
        setSubmitted(true)
        return
      }
      if (!res.ok) {
        setSubmitError('Something went wrong. Please try again.')
        return
      }
      setSubmitted(true)
    } catch {
      setSubmitError('Network error. Please check your connection and try again.')
    }
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-blue-700 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl p-8 max-w-sm w-full text-center shadow-xl">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            {duplicate ? 'We already have you!' : 'Inquiry Received!'}
          </h2>
          <p className="text-gray-500 text-sm">
            {duplicate
              ? 'We already have your information on file. Our team will reach out to you soon.'
              : 'Thank you! Our team will contact you within 24 hours to help you find your dream home.'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-blue-700">
      <div className="max-w-lg mx-auto p-4 py-8">
        <div className="text-center mb-6">
          <p className="text-blue-200 text-xs font-medium uppercase tracking-widest mb-1">8990 Housing Development Corp.</p>
          <h1 className="text-2xl font-bold text-white">Find Your Dream Home</h1>
          <p className="text-blue-200 text-sm mt-1">Fill out the form below and we&apos;ll get back to you shortly.</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6 space-y-5">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                {...register('fullName')}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Juan dela Cruz"
              />
              {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mobile Number <span className="text-red-500">*</span>
              </label>
              <input
                {...register('mobile')}
                type="tel"
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="09XX XXX XXXX"
              />
              {errors.mobile && <p className="text-red-500 text-xs mt-1">{errors.mobile.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Facebook Profile Link <span className="text-gray-400 text-xs">(optional)</span>
              </label>
              <input
                {...register('fbProfile')}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="https://facebook.com/yourprofile"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Project of Interest <span className="text-red-500">*</span>
              </label>
              <select
                {...register('project')}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                <option value="">Select a project...</option>
                {projects.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              {errors.project && <p className="text-red-500 text-xs mt-1">{errors.project.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                When are you planning to buy? <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {buyingTimelines.map((t) => (
                  <label
                    key={t}
                    className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2.5 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors"
                  >
                    <input type="radio" value={t} {...register('buyingTimeline')} className="text-blue-600 accent-blue-600" />
                    <span className="text-sm text-gray-700">{t}</span>
                  </label>
                ))}
              </div>
              {errors.buyingTimeline && <p className="text-red-500 text-xs mt-1">{errors.buyingTimeline.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Work Area / Location <span className="text-gray-400 text-xs">(optional)</span>
              </label>
              <input
                {...register('workArea')}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g. Makati, BGC, Quezon City"
              />
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="rentingNow"
                {...register('rentingNow')}
                className="w-4 h-4 accent-blue-600 rounded"
              />
              <label htmlFor="rentingNow" className="text-sm text-gray-700 cursor-pointer">
                I am currently renting
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Monthly Budget (₱) <span className="text-gray-400 text-xs">(optional)</span>
              </label>
              <input
                type="number"
                {...register('budgetMonthly', { valueAsNumber: true })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g. 15000"
                min={1}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Message / Questions <span className="text-gray-400 text-xs">(optional)</span>
              </label>
              <textarea
                {...register('notes')}
                rows={3}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="Any questions or specific requirements?"
              />
            </div>

            {submitError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3">
                {submitError}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-lg text-sm transition-colors"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Inquiry'}
            </button>
          </form>

          <p className="text-center text-xs text-gray-400 pt-1">
            Your information is kept confidential and will only be used to assist you with your home purchase.
          </p>
        </div>
      </div>
    </div>
  )
}
