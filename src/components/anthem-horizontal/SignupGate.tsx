'use client'

// Anthem copy of the shared SignupGate (6th Annual Anthem report). The form logic — fields, Customer.io
// identity, signup POST, consent — is identical to ../SignupGate.tsx; only the look is Anthem's
// (W31-style pop-up in Anthem colours, sticker logo). Keep the logic in step with the
// shared file if it changes.

import { useState } from 'react'
import Image from 'next/image'
import type { Report, FormField } from '@/sanity/types'
import { urlFor } from '@/sanity/image'
import { assetPath } from '@/lib/assetPath'
import { trackSignupConversion } from '@/lib/analytics'
import { buildCioIdentity } from '@/lib/cioIdentity'

const PRIVACY = { url: 'https://www.anthemawards.com/privacy-policy/', name: 'The Anthem Awards' }
const FONT = { fontFamily: "'roc-grotesk-variable', -apple-system, sans-serif" }

function FieldInput({ field, value, onChange, markRequired = false }: { field: FormField; value: string; onChange: (v: string) => void; markRequired?: boolean }) {
  const baseClass = "w-full border-0 border-b-2 bg-transparent px-1 py-2 text-base outline-none transition-colors"
  const fontStyle = FONT
  // Phones show no labels, so required fields carry the asterisk in the placeholder.
  const placeholder = markRequired && field.required ? `${field.label} *` : field.label

  if (field.fieldType === 'dropdown') {
    return (
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border-2 bg-transparent px-1 py-2 text-base outline-none transition-colors"
        style={fontStyle}
      >
        <option value="">{placeholder}</option>
        {field.dropdownOptions?.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    )
  }

  return (
    <input
      type={field.fieldType}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      required={field.required}
      className={baseClass}
      style={fontStyle}
    />
  )
}

export function SignupGate({ report, onComplete }: { report: Report; onComplete: () => void }) {
  const [formData, setFormData] = useState<Record<string, string>>({})
  const [consented, setConsented] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fields = report.formFields || []
  const privacy = PRIVACY

  function updateField(label: string, value: string) {
    setFormData((prev) => ({ ...prev, [label]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      const cioIdentity = buildCioIdentity(fields, formData)

      // Links for Customer.io's triggered emails — same contract as the
      // vertical gate. shareLink is the plain URL so a forwarded copy still
      // meets the gate and becomes a new lead; privateLink carries the
      // ?access=direct bypass this template also honours, so the recipient
      // lands straight in without filling the form again.
      const reportUrl = `${window.location.origin}${window.location.pathname}`
      const shareLink = reportUrl
      const privateLink = `${reportUrl}?access=direct`

      await fetch(`${process.env.NEXT_PUBLIC_SIGNUP_API_URL}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportSlug: report.slug.current,
          reportTitle: report.title,
          property: report.property || 'anthem',
          formData,
          cioIdentity,
          consented,
          consentedAt: new Date().toISOString(),
          specifier: report.specifier,
          privateLink,
          shareLink,
        }),
      }).catch(() => {})

      trackSignupConversion()
      if (cioIdentity) {
        window.analytics?.identify(cioIdentity.email, {
          firstName: cioIdentity.firstName,
          lastName: cioIdentity.lastName,
          organizationName: cioIdentity.company,
          jobTitle: cioIdentity.jobTitle,
        })
        window.analytics?.track('lead_created', { source: 'gated_content' })
      }
      onComplete()
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    // Layout follows the W31 sign-up pop-up (map/SignupGate): thin one-colour frame, asymmetric "leaf" corners,
    // brand-tinted overlay, quiet uppercase header, pill button; on phones the fields scroll inside the card
    // while the consent line and button stay pinned, so the button is always reachable. Colours in anthem.css.
    <div className="signup-gate-scope anthem-gate fixed inset-0 z-50 flex items-center justify-center px-3 md:px-4 py-4" style={{ height: '100dvh' }}>
      <div className="anthem-gate-frame w-full max-w-[575px] p-[3px] md:p-[4px] text-center flex flex-col max-h-full">
        <div className="anthem-gate-card relative flex flex-col min-h-0 overflow-hidden" style={FONT}>
          <form onSubmit={handleSubmit} className="flex flex-col min-h-0">
            <div className="min-h-0 overflow-y-auto px-5 md:px-10 pt-5 md:pt-8">
              {/* Logo — the CMS Header Image if set, otherwise the Anthem sticker */}
              <div className="mb-3 md:mb-5">
                {report.headerImage ? (
                  <Image
                    src={urlFor(report.headerImage).width(300).url()}
                    alt="The Anthem Awards"
                    width={120}
                    height={60}
                    className="mx-auto w-auto h-auto max-h-[50px] md:max-h-[64px]"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element -- static brand art from /public
                  <img src={assetPath('/anthem-horizontal/sticker-red.svg')} alt="The Anthem Awards" className="mx-auto h-[50px] md:h-[64px] w-auto" />
                )}
              </div>

              {report.signupTitle && (
                <h3 className="uppercase font-bold text-xs md:text-sm tracking-wider pb-2 whitespace-pre-line">{report.signupTitle}</h3>
              )}
              {report.signupSubhead && (
                <p className="text-xs md:text-sm mb-4 leading-relaxed whitespace-pre-line opacity-70">{report.signupSubhead}</p>
              )}

              {/* Mobile: compact stacked inputs */}
              <div className="md:hidden flex flex-col gap-2.5 text-left">
                {fields.map((field) => (
                  <div key={field.label} className="w-full">
                    <FieldInput
                      field={field}
                      value={formData[field.label] || ''}
                      onChange={(v) => updateField(field.label, v)}
                      markRequired
                    />
                  </div>
                ))}
              </div>

              {/* Desktop: side-by-side label + input */}
              <div className="hidden md:block">
                {fields.map((field) => (
                  <div key={field.label} className="flex flex-row items-center mb-3 text-left">
                    <label className="w-[30%] text-sm font-bold text-right pr-4">
                      {field.label}{field.required ? <span className="anthem-gate-accent ml-0.5">*</span> : ''}
                    </label>
                    <div className="w-[70%]">
                      <FieldInput
                        field={field}
                        value={formData[field.label] || ''}
                        onChange={(v) => updateField(field.label, v)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="shrink-0 px-5 md:px-10 pb-5 md:pb-8 pt-2">
              {error && <p className="anthem-gate-accent text-xs md:text-sm">{error}</p>}

              <label className="flex items-start gap-2 text-left text-[10px] md:text-xs mt-2 md:mt-3 cursor-pointer opacity-70">
                <input
                  type="checkbox"
                  checked={consented}
                  onChange={(e) => setConsented(e.target.checked)}
                  required
                  className="mt-0.5"
                />
                <span>
                  I agree to the{' '}
                  <a href={privacy.url} target="_blank" rel="noopener noreferrer" className="underline">
                    Privacy Policy
                  </a>{' '}
                  and consent to receive communications from {privacy.name}.
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting || !consented}
                className="anthem-gate-button flex items-center justify-between w-full max-w-[280px] mx-auto uppercase font-medium py-3 md:py-[14px] px-5 md:px-6 mt-3 md:mt-4 text-xs md:text-sm tracking-wider transition-colors disabled:opacity-50 cursor-pointer rounded-full"
              >
                <span>{submitting ? 'Submitting...' : (report.submitButtonText || 'Access the Report')}</span>
                <span className="text-base md:text-lg">→</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
