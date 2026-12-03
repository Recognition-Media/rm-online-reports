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
  for (const sel of ['.map-question-body strong', '.map-method-copy strong', '.w31-sec-copy strong', '.w31-sec-copy.is-emphasis p']) {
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

test('About The Webby Awards sits on the pink gradient (a small WebP) with black text, logo and button, so it stands apart from the cream Credits page', async () => {
  const { existsSync, statSync } = await import('node:fs')
  const rule = css.match(/\.map-root\.map-w31 \.w31-about \{([^}]*)\}/)[1]
  const url = rule.match(/url\('([^']+)'\)/)[1]
  assert.match(url, /^\/map\/w31\/about-bg\.webp$/)
  const file = new URL(`../../../../../public${url}`, import.meta.url)
  assert.ok(existsSync(file) && statSync(file).size < 250 * 1024, `${url} should exist and stay under 250 KB`)
  assert.match(rule, /color:\s*var\(--w31-ink\)/)
  assert.match(css, /\.w31-about-cta \{[^}]*background:\s*var\(--w31-ink\);[^}]*color:\s*var\(--w31-beige\)/)
  assert.match(css, /\.w31-about-logo \{[^}]*filter:\s*brightness\(0\)/)
})
