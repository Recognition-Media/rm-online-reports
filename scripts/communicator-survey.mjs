#!/usr/bin/env node
// Builds src/components/communicator/surveyData.ts from the Season 33 jury
// survey export (Google Sheets → File → Download → CSV).
//
//   node scripts/communicator-survey.mjs "<path to the downloaded CSV>"
//
// Only counts are written out. Names, titles, organizations and free-text
// answers stay in the CSV, which is never committed (it holds personal data).
// Columns are found by their question text, not their position, so a re-export
// with extra columns still works.

import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const csvPath = process.argv[2]
if (!csvPath) {
  console.error('Usage: node scripts/communicator-survey.mjs "<survey export>.csv"')
  process.exit(1)
}

// RFC 4180 CSV: quoted fields may hold commas, quotes ("") and line breaks.
function parseCsv(text) {
  const rows = []
  let row = [], field = '', quoted = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++ }
      else if (c === '"') quoted = false
      else field += c
    } else if (c === '"') quoted = true
    else if (c === ',') { row.push(field); field = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      row.push(field); rows.push(row); row = []; field = ''
    } else field += c
  }
  if (field || row.length) { row.push(field); rows.push(row) }
  return rows
}

const [header, ...body] = parseCsv(readFileSync(csvPath, 'utf8').replace(/^﻿/, ''))
const rows = body.filter((r) => r.some((c) => c.trim()))
const H = header.map((h) => h.trim())

function col(starts) {
  const i = H.findIndex((h) => h.startsWith(starts))
  if (i < 0) throw new Error(`Column not found: "${starts}"`)
  return i
}
const val = (r, i) => (r[i] ?? '').trim()

// ── Answer scales ───────────────────────────────────────────────────────────
const FREQ = ['Never', 'Rarely', 'Sometimes', 'Often', 'Always']
const SCALE = ['Fully human', 'Mostly human', 'Equal mix', 'Mostly tool-assisted', 'Fully tool-assisted']

// The form had typos in some option labels ("Ofter", "Sometime") and mixed
// capitalisation ("Mostly Human"); fold them into the canonical label.
function normFreq(v) {
  const s = v.toLowerCase()
  if (s.startsWith('never')) return 'Never'
  if (s.startsWith('rarely')) return 'Rarely'
  if (s.startsWith('sometime')) return 'Sometimes'
  if (s.startsWith('ofte')) return 'Often'
  if (s.startsWith('always')) return 'Always'
  return null
}
function normScale(v) {
  const s = v.toLowerCase()
  return SCALE.find((x) => x.toLowerCase() === s) ?? null
}
function tally(values, labels) {
  const counts = labels.map(() => 0)
  for (const v of values) {
    const i = labels.indexOf(v)
    if (i >= 0) counts[i]++
  }
  return counts
}

// ── Media types: each block starts at its "Do you work in …?" column ────────
const MEDIA = [
  ['film', 'Do you work in film and video?'],
  ['design', 'Do you work in design?'],
  ['web', 'Do you work on website or apps?'],
  ['social', 'Do you work in social media?'],
  ['podcast', 'Do you work in podcasting?'],
  ['marketing', 'Do you work in marketing or manage integrated campaigns?'],
  ['brand', 'Do you develop or manage brand and identity?'],
  ['corpcomms', 'Do you work in corporate communications or communications strategy?'],
  ['events', 'Do you work in events or experiential marketing?'],
  ['ai', 'Do you work in AI and emerging technology?'],
]

function mediaBlock(id, question) {
  const start = col(question)
  const freqCol = start + 1
  const stageCols = []
  for (let i = start + 2; i < H.length && /\[.+\]\s*$/.test(H[i]); i++) stageCols.push(i)
  const workers = rows.filter((r) => val(r, start) === 'Yes')
  return {
    id,
    respondents: workers.length,
    frequency: tally(workers.map((r) => normFreq(val(r, freqCol))), FREQ),
    stages: stageCols.map((i) => {
      const label = H[i].match(/\[(.+)\]\s*$/)[1].trim()
      const answers = workers.map((r) => val(r, i))
      return {
        label,
        counts: tally(answers.map(normScale), SCALE),
        notPartOfWork: answers.filter((a) => a.toLowerCase() === 'not part of my work').length,
      }
    }),
  }
}

// ── Who we surveyed ─────────────────────────────────────────────────────────
function orgType(v) {
  const s = v.toLowerCase()
  if (s.includes('production company')) return 'Production company'
  if (s.startsWith('independent')) return 'Independent / freelance'
  if (s.includes('in-house')) return 'In-house at a brand or organization'
  if (s.includes('agency')) return 'Agency'
  return 'Other'
}
const ORG = ['Agency', 'In-house at a brand or organization', 'Independent / freelance', 'Production company', 'Other']

const INDUSTRIES = [
  'Technology', 'B2B and professional services', 'Media and entertainment', 'Financial services',
  'Retail and consumer goods', 'Healthcare and pharmaceuticals', 'Nonprofit', 'Education',
  'Travel and hospitality', 'Food and beverage', 'Government and public sector', 'Automotive',
]
function industryCounts(i) {
  const counts = Object.fromEntries([...INDUSTRIES, 'Other'].map((k) => [k, 0]))
  for (const r of rows) {
    const v = val(r, i)
    if (!v) continue
    const picked = new Set(INDUSTRIES.filter((k) => v.includes(k)))
    let rest = v
    for (const k of picked) rest = rest.replace(k, '')
    for (const k of picked) counts[k]++
    if (rest.replace(/[,\s]/g, '')) counts.Other++
  }
  return Object.entries(counts).map(([label, count]) => ({ label, count }))
}

function choice(i, options) {
  // options: [label shown in the report, text the answer starts with]
  const counts = options.map(() => 0)
  for (const r of rows) {
    const v = val(r, i).replace(/’/g, "'").toLowerCase()
    const k = options.findIndex(([, prefix]) => v.startsWith(prefix.toLowerCase()))
    if (k >= 0) counts[k]++
  }
  return options.map(([label], k) => ({ label, count: counts[k] }))
}

// ── Looking forward ─────────────────────────────────────────────────────────
const SKILL_COLS = H.map((h, i) => [h, i]).filter(([h]) => h.startsWith('In your opinion, which skills'))
const AGREE = ['Disagree', 'Somewhat disagree', 'Neutral', 'Somewhat agree', 'Agree']
const AGREE_COLS = H.map((h, i) => [h, i]).filter(([h]) => h.startsWith('Do you agree or disagree?'))

const media = MEDIA.map(([id, q]) => mediaBlock(id, q))

const data = {
  respondents: rows.length,
  frequencyLabels: FREQ,
  scaleLabels: SCALE,
  who: {
    organization: (() => {
      const counts = tally(rows.map((r) => orgType(val(r, col('What type of organization')))), ORG)
      return ORG.map((label, k) => ({ label, count: counts[k] }))
    })(),
    industries: industryCounts(col('Which industries')),
    toolUse: choice(col('How would you describe your use'), [
      ['I blend', 'I blend'],
      ["I'm selective", "I'm selective"],
      ['I lean in', 'I lean in'],
    ]),
    change: choice(col('How has your use of emerging tools changed'), [
      ['A lot more', 'I use them a lot more'],
      ['A little more', 'I use them a little more'],
      ['About the same', 'About the same'],
      ['A little less', 'I use them a little less'],
      ['A lot less', 'I use them a lot less'],
    ]),
  },
  media: media.filter((m) => m.id !== 'ai'),
  ai: media.find((m) => m.id === 'ai'),
  forward: {
    planning: choice(col('How far ahead'), [
      ["We don't plan ahead", "We don't plan ahead"],
      ['A few months', 'A few months'],
      ['6–12 months', '6–12 months'],
      ['1–2 years', '1–2 years'],
      ['2+ years', '2+ years'],
    ]),
    confidence: choice(col('How confident are you'), [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5']]),
    expectedUse: choice(col('How do you expect to use emerging tools'), [
      ['Much less', 'Much less'], ['Less', 'Less'], ['About the same', 'About the same'], ['More', 'More'], ['Much more', 'Much more'],
    ]),
    hiring: choice(col('How do you expect the way you hire'), [
      ['Not at all', 'Not at all'], ['Not much', 'Not much'], ['Somewhat', 'Somewhat'], ['A lot', 'A lot'],
      ["Not involved in hiring", "I'm not involved"],
    ]),
    skills: SKILL_COLS.map(([h, i]) => {
      const answers = rows.map((r) => val(r, i))
      return {
        label: h.match(/\[(.+)\]\s*$/)[1].trim(),
        first: answers.filter((a) => a === '1st').length,
        second: answers.filter((a) => a === '2nd').length,
        third: answers.filter((a) => a === '3rd').length,
      }
    }),
    agreeLabels: AGREE,
    statements: AGREE_COLS.map(([h, i]) => ({
      label: h.match(/\[(.+)\]\s*$/)[1].trim(),
      counts: tally(rows.map((r) => val(r, i)), AGREE),
    })),
  },
}

const out = join(dirname(fileURLToPath(import.meta.url)), '../src/components/communicator/surveyData.ts')
writeFileSync(
  out,
  `// GENERATED by scripts/communicator-survey.mjs from the Season 33 jury survey
// export. Do not edit by hand: re-run the script with the latest CSV.
// Counts only; no names or free-text answers.

import type { SurveyData } from './surveyTypes'

export const survey: SurveyData = ${JSON.stringify(data, null, 2)}
`,
)
console.log(`Wrote ${out}: ${rows.length} responses, ${media.length} media blocks`)
for (const m of media) console.log(`  ${m.id}: ${m.respondents} respondents, ${m.stages.length} stages`)
