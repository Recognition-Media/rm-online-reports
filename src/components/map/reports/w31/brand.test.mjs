import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('./brand.css', import.meta.url), 'utf8')

test('brand.css loads both Terminal Grotesque font files (display font for headers and numbers)', () => {
  for (const [family, file] of [['W31 Terminal Grotesque', 'terminal-grotesque.woff2'], ['W31 Terminal Grotesque Open', 'terminal-grotesque-open.woff2']]) {
    const block = css.match(new RegExp(`@font-face\\s*\\{[^}]*font-family:\\s*'${family}';[^}]*\\}`))
    assert.ok(block, `missing @font-face for ${family}`)
    assert.ok(block[0].includes(`/map/w31/fonts/${file}`), `${family} should load ${file}`)
  }
})

test('brand.css loads GT Standard Black Oblique for the question header', () => {
  assert.match(css, /@font-face\s*\{[^}]*font-family:\s*'W31 GT Standard';[^}]*\/map\/w31\/fonts\/gt-standard-black-oblique\.woff2/)
})

test('emphasis inside body copy is Aktiv Grotesk Medium (500); bold is kept for data modules', () => {
  const rule = css.match(/\/\* Body-copy emphasis[^*]*\*\/\s*([^{]+)\{([^}]*)\}/)
  assert.ok(rule, 'missing the body-copy emphasis rule')
  for (const sel of ['.map-question-body strong', '.map-method-copy strong', '.w31-sec-copy strong', '.w31-sec-copy p.is-kicker']) {
    assert.ok(rule[1].includes(sel), `${sel} should be Medium`)
  }
  assert.match(rule[2], /font-weight:\s*500/)
  assert.match(rule[2], /font-family:\s*'W31 Aktiv'/)
})

test('Meaning and Form are Bold in the map intro explainer (an exception to Medium body emphasis)', () => {
  assert.match(css, /\.map-root\.map-w31 \.map-framing-copy strong \{[^}]*font-weight:\s*700/)
})

test('theme drawers fill with their theme color and use its contrast ink (art director feedback, option A)', () => {
  assert.match(css, /\.map-panel\.is-color \{[^}]*background:\s*var\(--panel-bg\)[^}]*color:\s*var\(--panel-ink\)/)
})

test('quote pairs keep the full-size headshot (104px), only the quote text gets smaller', () => {
  assert.ok(!/\.w31-sec-quotes\.is-pair \.w31-sec-photo \{/.test(css), 'no smaller photo rule for pairs')
})

test('fast first paint (Steve, slow-connection test): every font is a small WOFF2 that shows text right away, and the site-wide 550 KB Aktiv TTFs are not used', async () => {
  const { existsSync, statSync } = await import('node:fs')
  const faces = css.match(/@font-face\s*\{[^}]*\}/g)
  assert.equal(faces.length, 5)
  for (const face of faces) {
    const url = face.match(/url\('([^']+)'\)/)[1]
    assert.match(url, /^\/map\/w31\/fonts\/.+\.woff2$/)
    assert.match(face, /format\('woff2'\)/)
    assert.match(face, /font-display:\s*swap/)
    const file = new URL(`../../../../../public${url}`, import.meta.url)
    assert.ok(existsSync(file), `${url} is missing`)
    assert.ok(statSync(file).size < 80 * 1024, `${url} should stay under 80 KB`)
  }
  assert.ok(!/'Aktiv Grotesk'/.test(css), "use 'W31 Aktiv' (this report's WOFF2 copy), not the site-wide 'Aktiv Grotesk' TTFs")
})

test('the landing and report backgrounds are small WebP files', async () => {
  const { existsSync, statSync } = await import('node:fs')
  for (const v of ['--map-landing-bg', '--map-report-bg']) {
    const url = css.match(new RegExp(`${v}:\\s*url\\('([^']+)'\\)`))[1]
    assert.match(url, /\.webp$/)
    const file = new URL(`../../../../../public${url}`, import.meta.url)
    assert.ok(existsSync(file) && statSync(file).size < 100 * 1024, `${url} should exist and stay under 100 KB`)
  }
})

test('rich text lists sit in the report type with brand bullets', () => {
  assert.match(css, /\.w31-rich-list \{[^}]*\}/)
  assert.match(css, /\.w31-rich-list li[^{]*\{[^}]*\}/)
})

test('CMS Underline works in every rich text box, not just section copy: one accent-underline rule, and each box has a default accent color', () => {
  assert.match(css, /\.w31-rich-u \{[^}]*text-decoration:\s*underline[^}]*text-decoration-color:\s*var\(--sec, currentColor\)/)
  for (const box of ['.map-question-body', '.map-method-copy', '.map-framing-copy', '.map-framing-bar', '.w31-about', '.w31-drawer', '.map-panel.is-color .w31-drawer']) {
    assert.ok(css.includes(`${box} { --sec:`), `${box} needs a default --sec`)
  }
})

test('a Kicker paragraph is Medium in any rich text box', () => {
  assert.match(css, /\.map-root\.map-w31 p\.is-kicker \{[^}]*font-weight:\s*500/)
})

test('phones: the map scrolls sideways at a bigger size, with the preview card pinned and no gap under it; the opening question is not pinned', () => {
  const phone = css.match(/\/\* Phones \(mobile review 2026-12-03\)[\s\S]*?@media \(max-width: 700px\) \{([\s\S]*?)\n\}/)
  assert.ok(phone, 'missing the phones block')
  const b = phone[1]
  assert.match(b, /\.map-stage-wrap \{[^}]*overflow-x:\s*auto/)
  assert.match(b, /\.map-stage \{[^}]*width:\s*1000px/)
  assert.match(b, /\.w31-peek\.is-mob \{[^}]*position:\s*sticky/)
  assert.match(b, /\.map-q-scene \{[^}]*height:\s*auto/)
  assert.match(b, /\.map-q-stage \{[^}]*position:\s*static/)
  assert.match(b, /\.map-framing-bar li\.is-phone-only \{[^}]*display:\s*(flex|list-item|block)/)
})

test('phone-only instruction lines are hidden on desktop', () => {
  assert.match(css, /\.map-root\.map-w31 \.map-framing-bar li\.is-phone-only \{ display: none; \}/)
})

test('phones: the ticker stacks (label on top, items full width) and the opening copy is 20px', () => {
  const b = css.match(/\/\* Phones \(mobile review 2026-12-03\)[\s\S]*?@media \(max-width: 700px\) \{([\s\S]*?)\n\}/)[1]
  assert.match(b, /\.map-ticker \{[^}]*flex-direction:\s*column/)
  assert.match(b, /--map-ticker-height:\s*\d+px/)
  assert.match(b, /\.map-question-body p[^{]*\{[^}]*font-size:\s*20px/)
})

test('phones: the Collective Memories headline is bigger and rewraps into shorter lines', () => {
  const b = css.match(/\/\* Phones \(mobile review 2026-12-03\)[\s\S]*?@media \(max-width: 700px\) \{([\s\S]*?)\n\}/)[1]
  assert.match(b, /\.map-method-gt \{[^}]*display:\s*inline[^}]*font-size:\s*min\(52px, calc\(\(100vw - 32px\) \/ 7\.6\)\)/)
  assert.match(b, /\.map-method-gt \+ \.map-method-gt::before \{[^}]*content:\s*' '/)
  assert.match(b, /\.map-method-open \{[^}]*font-size:\s*min\(56px/)
})

test('Takeaways layout A: rows with soft dividers (no black rules), stacking on phones', () => {
  assert.match(css, /\.w31-take-row \{[^}]*grid-template-columns[^}]*\}/)
  assert.match(css, /\.w31-take-row \+ \.w31-take-row \{[^}]*border-top:\s*1px solid color-mix\(in srgb, var\(--w31-ink\) 1\d%, transparent\)/)
  const b = css.match(/\/\* Phones \(mobile review 2026-12-03\)[\s\S]*?@media \(max-width: 700px\) \{([\s\S]*?)\n\}/)[1]
  assert.match(b, /\.w31-take-row \{[^}]*grid-template-columns:\s*minmax\(0, 1fr\)/)
})

test('teaser gate wall: the next section fades out under a gradient with a black "keep reading" button', () => {
  assert.match(css, /\.w31-gate-wall \{[^}]*position:\s*relative/)
  assert.match(css, /\.w31-gate-wall::after \{[^}]*linear-gradient/)
  assert.match(css, /\.w31-gate-wall-btn \{[^}]*background:\s*var\(--w31-ink\)/)
})

test('sign-up pop-up uses the asymmetric "leaf" corners (Steve, chosen 2026-12-03): big top-left/bottom-right, small top-right/bottom-left', () => {
  assert.match(css, /--map-gate-radius:\s*56px 12px 56px 12px/)
  assert.match(css, /--map-gate-card-radius:\s*52px 8px 52px 8px/)
})
