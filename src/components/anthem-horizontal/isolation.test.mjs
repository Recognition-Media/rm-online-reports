import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

// The Anthem copy of the horizontal layout (6th Annual Anthem report). Same guard as Communicator's:
// it must never import Webby's visual components, and Webby's files must stay as they are on main.
const here = dirname(fileURLToPath(import.meta.url))
const WEBBY_VISUAL = ['HeroSection', 'IntroLetter', 'TrendSection', 'TrendContainer', 'TrendIntro', 'EntryStats', 'IadasSection', 'ReportFooter', 'AnimatedBg', 'IdleArrows']
const files = () => readdirSync(here).filter((f) => f.endsWith('.tsx'))

test('the Anthem horizontal layout exists', () => {
  assert.ok(files().includes('ReportView.tsx'))
})

test('Anthem horizontal files never import Webby visual components or the horizontal layout', () => {
  for (const f of files()) {
    const src = readFileSync(join(here, f), 'utf8')
    for (const name of WEBBY_VISUAL) {
      assert.ok(!new RegExp(`from ['"](\\.\\./|@/components/)${name}['"]`).test(src), `${f} imports ${name}`)
    }
    assert.ok(!/from ['"](\.\.\/|@\/components\/)(horizontal|communicator)\//.test(src), `${f} imports another layout`)
  }
})

test('Webby horizontal layout files are unchanged from main', () => {
  const paths = ['src/components/horizontal', ...WEBBY_VISUAL.map((n) => `src/components/${n}.tsx`)]
  const out = execFileSync('git', ['diff', '--name-only', 'origin/main', '--', ...paths], { cwd: join(here, '../../..') }).toString().trim()
  assert.equal(out, '')
})

test('no Webby names, logos or links outside comments (IADAS judges Anthem, so it stays)', () => {
  const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/^\s*\/\/.*$/gm, '').replace(/([^:])\/\/[^\n'"`]*$/gm, '$1')
  // The one deliberate mention: the footer's "Presented by: The Webby Awards" credit, mirroring anthemawards.com
  // (2026-12-18). Only that logo, its alt/label text and its link are allowed, and only in ReportFooter.tsx.
  const PRESENTED_BY = /https:\/\/www\.webbyawards\.com\/|footer-webby-presented\.svg|"The Webby Awards"/g
  for (const f of files()) {
    let code = strip(readFileSync(join(here, f), 'utf8'))
    if (f.endsWith('ReportFooter.tsx')) code = code.replace(PRESENTED_BY, '')
    const hit = code.match(/webby|kpmg|aktiv/i)
    assert.equal(hit, null, `${f} still mentions "${hit?.[0]}" near: ${hit ? code.slice(Math.max(0, hit.index - 60), hit.index + 60) : ''}`)
  }
})

test('no Webby fallback copy (Internet, 30-year, Webby numbers, Best of the Web)', () => {
  for (const f of files()) {
    const code = readFileSync(join(here, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
    const hit = code.match(/\bInternet\b|30-year|13,000\+|Best of the Web|\b1996\b/i)
    assert.equal(hit, null, `${f} still has Webby copy "${hit?.[0]}" near: ${hit ? code.slice(Math.max(0, hit.index - 80), hit.index + 60) : ''}`)
  }
})

test('Anthem image paths go through the base path (branch previews live under /preview/…)', () => {
  for (const f of files()) {
    assert.doesNotMatch(readFileSync(join(here, f), 'utf8'), /src="\/anthem-horizontal\//, `${f} uses a root-only path`)
  }
})
