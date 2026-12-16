'use client'

// Anthem copy of the shared SignupGate (6th Annual Anthem report). The form logic — fields, Customer.io
// identity, signup POST, consent — is identical to ../SignupGate.tsx; only the look is Anthem's
// (palette border, sticker logo, Roc Grotesk / Decoy, deep-green button). Keep the logic in step with the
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
  const baseClass = "w-full border-0 border-b-2 border-[#21261A]/25 bg-transparent px-1 py-2 text-base text-[#21261A] placeholder:text-[#4A4E40]/70 outline-none focus:border-[#8C001C] transition-colors"
  const fontStyle = FONT
  // Phones show no labels, so required fields carry the asterisk in the placeholder.
  const placeholder = markRequired && field.required ? `${field.label} *` : field.label

  if (field.fieldType === 'dropdown') {
    return (
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border-2 border-[#21261A]/25 bg-transparent px-1 py-2 text-base text-[#21261A] outline-none focus:border-[#8C001C] transition-colors"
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
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center px-3 md:px-4 overflow-y-auto">
      <div
        className="w-full max-w-[575px] p-[6px] md:p-[10px] text-center text-[#21261A] my-4"
        style={{
          background: 'linear-gradient(270deg, #8C001C, #FDC04F, #00B469, #066DBA, #D17DD0, #8C001C)',
          backgroundSize: '300% 300%',
          animation: 'gradientBorder 6s linear infinite',
        }}
      >
        <style>{`
          @keyframes gradientBorder {
            0% { background-position: 0% 50%; }
            100% { background-position: 300% 50%; }
          }
        `}</style>
        <div className="bg-[#F6F2E7] p-5 md:p-10" style={FONT}>
        {/* Logo — the CMS Header Image if set, otherwise the Anthem sticker */}
        <div className="mb-4 md:mb-6">
          {report.headerImage ? (
            <Image
              src={urlFor(report.headerImage).width(300).url()}
              alt="The Anthem Awards"
              width={120}
              height={60}
              className="mx-auto w-auto h-auto max-h-[48px] md:max-h-[72px]"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element -- static brand art from /public
            <img src={assetPath('/anthem-horizontal/sticker-red.svg')} alt="The Anthem Awards" className="mx-auto h-[48px] md:h-[72px] w-auto" />
          )}
        </div>

        {report.signupTitle && (
          <h3 className="pb-3 md:pb-4 whitespace-pre-line text-[22px] md:text-[28px] leading-[1.05] text-[#8C001C]" style={{ fontFamily: "'decoy', Georgia, serif", fontWeight: 700 }}>
            {report.signupTitle}
          </h3>
        )}
        {report.signupSubhead && (
          <p className="text-sm md:text-[15px] mb-5 md:mb-8 leading-relaxed whitespace-pre-line">
            {report.signupSubhead}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          {/* Mobile: compact stacked inputs with placeholder labels */}
          <div className="md:hidden flex flex-col gap-3 text-left">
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
              <div key={field.label} className="flex flex-row items-center mb-5 text-left">
                <label className="w-[30%] text-sm font-bold text-right pr-4">
                  {field.label}{field.required ? <span className="text-[#8C001C] ml-0.5">*</span> : ''}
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

          {error && <p className="text-xs md:text-sm text-[#8C001C]">{error}</p>}

          <label className="flex items-start gap-2 text-left text-[10px] md:text-xs text-[#4A4E40] mt-3 md:mt-4 cursor-pointer">
            <input
              type="checkbox"
              checked={consented}
              onChange={(e) => setConsented(e.target.checked)}
              required
              className="mt-0.5"
            />
            <span>
              I agree to the{' '}
              <a href={privacy.url} target="_blank" rel="noopener noreferrer" className="underline text-[#21261A]">
                Privacy Policy
              </a>{' '}
              and consent to receive communications from {privacy.name}.
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting || !consented}
            className="flex items-center justify-center gap-2 w-full max-w-[280px] mx-auto bg-[#21261A] text-[#E3DDCA] uppercase font-medium py-3 md:py-4 px-5 md:px-6 mt-4 md:mt-6 text-xs md:text-sm tracking-wider hover:bg-[#8C001C] transition-colors disabled:opacity-50 cursor-pointer"
          >
            <span>{submitting ? 'Submitting...' : (report.submitButtonText || 'Access Report')}</span>
            <span className="text-base md:text-lg">→</span>
          </button>
        </form>
        </div>
      </div>
    </div>
  )
}
