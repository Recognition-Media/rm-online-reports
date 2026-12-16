import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const WEBBY_VISUAL = ['HeroSection', 'IntroLetter', 'TrendSection', 'TrendContainer', 'TrendIntro', 'EntryStats', 'IadasSection', 'ReportFooter', 'AnimatedBg', 'IdleArrows']
const files = () => readdirSync(here).filter((f) => f.endsWith('.tsx'))

test('the Communicator layout exists', () => {
  assert.ok(files().includes('ReportView.tsx'))
})

test('Communicator files never import Webby visual components or the horizontal layout', () => {
  for (const f of files()) {
    const src = readFileSync(join(here, f), 'utf8')
    for (const name of WEBBY_VISUAL) {
      assert.ok(!new RegExp(`from ['"](\\.\\./|@/components/)${name}['"]`).test(src), `${f} imports ${name}`)
    }
    assert.ok(!/from ['"](\.\.\/|@\/components\/)horizontal\//.test(src), `${f} imports the horizontal layout`)
  }
})

test('Webby horizontal layout files are unchanged from main', () => {
  const paths = ['src/components/horizontal', ...WEBBY_VISUAL.map((n) => `src/components/${n}.tsx`)]
  const out = execFileSync('git', ['diff', '--name-only', 'origin/main', '--', ...paths], { cwd: join(here, '../../..') }).toString().trim()
  assert.equal(out, '')
})

test('no Webby names, assets or links outside comments', () => {
  const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/^\s*\/\/.*$/gm, '').replace(/([^:])\/\/[^\n'"`]*$/gm, '$1')
  for (const f of files()) {
    const code = stripComments(readFileSync(join(here, f), 'utf8'))
    // report.iadas* are Sanity field names shared with Webby docs (the AIVA card reads them).
    const hit = code.replace(/report\.iadas\w*/g, '').match(/webby|kpmg|iadas|aktiv/i)
    assert.equal(hit, null, `${f} still mentions "${hit?.[0]}" near: ${hit ? code.slice(Math.max(0, hit.index - 60), hit.index + 60) : ''}`)
  }
})

test('no Webby or IADAS fallback copy (Internet, Digital Arts, 30-year, Webby numbers)', () => {
  for (const f of files()) {
    const code = readFileSync(join(here, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
    const hit = code.match(/Digital Arts|\bInternet\b|30-year|13,000\+|Best of the Web|\b1996\b/i)
    assert.equal(hit, null, `${f} still has Webby copy "${hit?.[0]}" near: ${hit ? code.slice(Math.max(0, hit.index - 80), hit.index + 60) : ''}`)
  }
})

test('Communicator image paths go through the base path', () => {
  for (const f of files()) {
    const code = readFileSync(join(here, f), 'utf8')
    assert.doesNotMatch(code, /src="\/communicator\//, `${f} uses a root-only /communicator/ path`)
  }
})
