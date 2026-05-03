'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'

interface FormState {
  fullName: string
  mobile: string
  fbProfile: string
  project: string
  buyingTimeline: string
  workArea: string
  rentingNow: boolean | null
  budgetMonthly: string
  notes: string
}

type StepId = keyof FormState

interface Step {
  id: StepId
  question: string
  subtitle?: string
  type: 'text' | 'tel' | 'url' | 'number' | 'textarea' | 'cards' | 'yesno'
  required: boolean
  placeholder?: string
  autoAdvance?: boolean // advance immediately on selection
}

const STEPS: Step[] = [
  {
    id: 'fullName',
    question: "What's your full name?",
    type: 'text',
    required: true,
    placeholder: 'Juan dela Cruz',
  },
  {
    id: 'mobile',
    question: "What's your mobile number?",
    subtitle: 'We\'ll use this to contact you about your inquiry.',
    type: 'tel',
    required: true,
    placeholder: '09XX XXX XXXX',
  },
  {
    id: 'project',
    question: 'Which project are you interested in?',
    type: 'cards',
    required: true,
    autoAdvance: true,
  },
  {
    id: 'buyingTimeline',
    question: 'When are you planning to buy?',
    type: 'cards',
    required: true,
    autoAdvance: true,
  },
  {
    id: 'fbProfile',
    question: 'Got a Facebook profile link?',
    subtitle: 'Makes it easier for us to reach you on Messenger.',
    type: 'url',
    required: false,
    placeholder: 'https://facebook.com/yourname',
  },
  {
    id: 'workArea',
    question: 'Where do you currently work?',
    subtitle: "Helps us find a project closest to you.",
    type: 'text',
    required: false,
    placeholder: 'e.g. Makati, BGC, Quezon City',
  },
  {
    id: 'rentingNow',
    question: 'Are you currently renting?',
    type: 'yesno',
    required: false,
    autoAdvance: true,
  },
  {
    id: 'budgetMonthly',
    question: "What's your monthly budget?",
    subtitle: 'Optional — helps us recommend the right unit for you.',
    type: 'number',
    required: false,
    placeholder: '15000',
  },
  {
    id: 'notes',
    question: 'Any questions or special requests?',
    type: 'textarea',
    required: false,
    placeholder: "Anything you'd like us to know...",
  },
]

export default function FormWizard() {
  const searchParams = useSearchParams()
  const source   = searchParams.get('source')   || 'Online Form'
  const agent    = searchParams.get('agent')    || ''
  const campaign = searchParams.get('campaign') || ''

  const [step, setStep]           = useState(0)
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward')
  const [animKey, setAnimKey]     = useState(0)
  const [formState, setFormState] = useState<FormState>({
    fullName: '', mobile: '', fbProfile: '', project: '',
    buyingTimeline: '', workArea: '', rentingNow: null, budgetMonthly: '', notes: '',
  })
  const [projects, setProjects]   = useState<string[]>([])
  const [timelines, setTimelines] = useState<string[]>([])
  const [submitted, setSubmitted] = useState(false)
  const [duplicate, setDuplicate] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null)

  useEffect(() => {
    fetch('/api/config')
      .then((r) => r.json())
      .then((cfg) => {
        setProjects(cfg.projects || [])
        setTimelines(cfg.buyingTimelines || [])
      })
  }, [])

  // Focus text input when step changes
  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 280)
    return () => clearTimeout(t)
  }, [step])

  const currentStep = STEPS[step]
  const isLastStep  = step === STEPS.length - 1

  const canAdvance = useCallback(() => {
    if (!currentStep.required) return true
    if (currentStep.id === 'rentingNow') return formState.rentingNow !== null
    const val = formState[currentStep.id]
    return val !== '' && val !== null
  }, [currentStep, formState])

  const advance = useCallback(() => {
    setDirection('forward')
    setAnimKey((k) => k + 1)
    setStep((s) => s + 1)
  }, [])

  const goBack = useCallback(() => {
    if (step === 0) return
    setDirection('backward')
    setAnimKey((k) => k + 1)
    setStep((s) => s - 1)
  }, [step])

  const updateField = useCallback(
    (id: StepId, value: string | boolean | null, autoAdvance = false) => {
      setFormState((prev) => ({ ...prev, [id]: value }))
      if (autoAdvance && !isLastStep) {
        setTimeout(advance, 380)
      }
    },
    [advance, isLastStep],
  )

  const handleNext = useCallback(async () => {
    if (!canAdvance()) return
    if (isLastStep) {
      await handleSubmit()
    } else {
      advance()
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canAdvance, isLastStep, advance])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && currentStep.type !== 'textarea') {
      e.preventDefault()
      handleNext()
    }
  }

  async function handleSubmit() {
    setSubmitting(true)
    setSubmitError('')
    try {
      const res = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName:      formState.fullName,
          mobile:        formState.mobile,
          fbProfile:     formState.fbProfile   || undefined,
          project:       formState.project,
          buyingTimeline: formState.buyingTimeline,
          workArea:      formState.workArea     || undefined,
          rentingNow:    formState.rentingNow === true,
          budgetMonthly: formState.budgetMonthly ? parseInt(formState.budgetMonthly) : undefined,
          notes:         formState.notes        || undefined,
          source, assignedTo: agent, campaign,
        }),
      })
      if (res.status === 409) { setDuplicate(true); setSubmitted(true); return }
      if (!res.ok) { setSubmitError('Something went wrong. Please try again.'); return }
      setSubmitted(true)
    } catch {
      setSubmitError('Network error. Please check your connection.')
    } finally {
      setSubmitting(false)
    }
  }

  // ── Thank-you screen ────────────────────────────────────────────────────────
  if (submitted) {
    return (
      <div className="min-h-screen bg-blue-700 flex items-center justify-center p-6">
        <div className="text-center max-w-sm">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-white mb-3">
            {duplicate ? 'Already on our list!' : 'You\'re all set!'}
          </h2>
          <p className="text-blue-200 text-lg leading-relaxed">
            {duplicate
              ? 'We already have your information. Our team will reach out to you very soon.'
              : `Thanks, ${formState.fullName.split(' ')[0]}! Our team will contact you within 24 hours to discuss your dream home.`}
          </p>
          <div className="mt-8 pt-8 border-t border-white/20">
            <p className="text-blue-300 text-sm">8990 Housing Development Corporation</p>
          </div>
        </div>
      </div>
    )
  }

  // ── Step content ────────────────────────────────────────────────────────────
  const renderInput = () => {
    switch (currentStep.type) {
      case 'text':
      case 'tel':
      case 'url':
        return (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type={currentStep.type === 'url' ? 'text' : currentStep.type}
            value={formState[currentStep.id] as string}
            onChange={(e) => updateField(currentStep.id, e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={currentStep.placeholder}
            className="w-full bg-transparent outline-none text-2xl text-white placeholder-white/30 border-b-2 border-white/30 focus:border-white pb-2 transition-colors"
            autoComplete="off"
          />
        )

      case 'number':
        return (
          <div className="flex items-baseline gap-2 border-b-2 border-white/30 focus-within:border-white transition-colors pb-2">
            <span className="text-2xl text-white/50">₱</span>
            <input
              ref={inputRef as React.RefObject<HTMLInputElement>}
              type="number"
              value={formState.budgetMonthly}
              onChange={(e) => updateField('budgetMonthly', e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={currentStep.placeholder}
              className="flex-1 bg-transparent outline-none text-2xl text-white placeholder-white/30"
              min={1}
            />
          </div>
        )

      case 'textarea':
        return (
          <textarea
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            value={formState.notes}
            onChange={(e) => updateField('notes', e.target.value)}
            placeholder={currentStep.placeholder}
            rows={4}
            className="w-full bg-transparent outline-none text-xl text-white placeholder-white/30 border-b-2 border-white/30 focus:border-white pb-2 transition-colors resize-none"
          />
        )

      case 'cards':
        const options = currentStep.id === 'project' ? projects : timelines
        const selected = formState[currentStep.id] as string
        const isGrid   = currentStep.id === 'buyingTimeline'
        return (
          <div className={`${isGrid ? 'grid grid-cols-2 gap-3' : 'flex flex-col gap-2.5'} max-h-72 overflow-y-auto pr-1`}>
            {options.map((opt) => (
              <button
                key={opt}
                onClick={() => updateField(currentStep.id, opt, currentStep.autoAdvance)}
                className={`text-left px-4 py-3.5 rounded-xl border-2 font-medium transition-all ${
                  selected === opt
                    ? 'border-white bg-white text-blue-700'
                    : 'border-white/30 text-white hover:border-white/60 hover:bg-white/10'
                } ${isGrid ? 'text-center' : ''}`}
              >
                {opt}
              </button>
            ))}
          </div>
        )

      case 'yesno':
        return (
          <div className="grid grid-cols-2 gap-4">
            {([{ label: 'Yes', value: true }, { label: 'No', value: false }] as const).map((opt) => (
              <button
                key={opt.label}
                onClick={() => updateField('rentingNow', opt.value, currentStep.autoAdvance)}
                className={`py-6 text-2xl font-bold rounded-2xl border-2 transition-all ${
                  formState.rentingNow === opt.value
                    ? 'border-white bg-white text-blue-700'
                    : 'border-white/30 text-white hover:border-white/60 hover:bg-white/10'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )
    }
  }

  const progress = (step / STEPS.length) * 100

  return (
    <>
      <style>{`
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(48px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes slideInLeft {
          from { opacity: 0; transform: translateX(-48px); }
          to   { opacity: 1; transform: translateX(0); }
        }
      `}</style>

      <div className="min-h-screen bg-blue-700 flex flex-col">

        {/* Progress bar */}
        <div className="h-1 bg-blue-600/60">
          <div
            className="h-full bg-white transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Top nav */}
        <div className="flex items-center justify-between px-5 pt-4">
          <button
            onClick={goBack}
            className={`flex items-center gap-1 text-white/70 hover:text-white transition-colors text-sm font-medium ${step === 0 ? 'invisible' : ''}`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>
          <span className="text-white/50 text-sm">
            {step + 1} <span className="text-white/30">/</span> {STEPS.length}
          </span>
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col px-6 pt-10 pb-6 max-w-lg mx-auto w-full">

          {/* Animated step */}
          <div
            key={animKey}
            className="flex-1 flex flex-col"
            style={{
              animation: `${direction === 'forward' ? 'slideInRight' : 'slideInLeft'} 0.25s ease-out`,
            }}
          >
            {/* Question */}
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-white leading-tight mb-2">
                {currentStep.question}
              </h2>
              {currentStep.subtitle && (
                <p className="text-blue-200 text-sm leading-relaxed">{currentStep.subtitle}</p>
              )}
            </div>

            {/* Input area */}
            <div className="flex-1">
              {renderInput()}
            </div>
          </div>

          {/* Bottom actions */}
          <div className="mt-8 space-y-3">
            {submitError && (
              <p className="text-red-300 text-sm text-center">{submitError}</p>
            )}

            <div className="flex items-center gap-3">
              {/* Skip button for optional fields */}
              {!currentStep.required && currentStep.type !== 'cards' && currentStep.type !== 'yesno' && (
                <button
                  onClick={isLastStep ? handleSubmit : advance}
                  className="text-white/50 hover:text-white/80 text-sm transition-colors"
                >
                  Skip
                </button>
              )}

              <button
                onClick={handleNext}
                disabled={!canAdvance() || submitting}
                className={`ml-auto flex items-center gap-2 px-8 py-3.5 rounded-xl font-semibold text-sm transition-all ${
                  canAdvance()
                    ? 'bg-white text-blue-700 hover:bg-blue-50 shadow-lg shadow-blue-900/30'
                    : 'bg-white/20 text-white/40 cursor-not-allowed'
                }`}
              >
                {submitting
                  ? 'Submitting...'
                  : isLastStep
                  ? 'Submit'
                  : (
                    <>
                      OK
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </>
                  )}
              </button>
            </div>

            <p className="text-center text-white/30 text-xs">
              8990 Housing Development Corp. &middot; Your info is kept private.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
