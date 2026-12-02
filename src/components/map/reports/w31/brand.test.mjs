import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('./brand.css', import.meta.url), 'utf8')

test('brand.css loads both Terminal Grotesque font files (display font for headers and numbers)', () => {
  for (const [family, file] of [['W31 Terminal Grotesque', 'terminal-grotesque.ttf'], ['W31 Terminal Grotesque Open', 'terminal-grotesque-open.otf']]) {
    const block = css.match(new RegExp(`@font-face\\s*\\{[^}]*font-family:\\s*'${family}';[^}]*\\}`))
    assert.ok(block, `missing @font-face for ${family}`)
    assert.ok(block[0].includes(`/map/w31/fonts/${file}`), `${family} should load ${file}`)
  }
})

test('brand.css loads GT Standard Black Oblique for the question header', () => {
  assert.match(css, /@font-face\s*\{[^}]*font-family:\s*'W31 GT Standard';[^}]*\/map\/w31\/fonts\/gt-standard-black-oblique\.otf/)
})

test('emphasis inside body copy is Aktiv Grotesk Medium (500); bold is kept for data modules', () => {
  const rule = css.match(/\/\* Body-copy emphasis[^*]*\*\/\s*([^{]+)\{([^}]*)\}/)
  assert.ok(rule, 'missing the body-copy emphasis rule')
  for (const sel of ['.map-question-body strong', '.map-method-copy strong', '.w31-sec-copy strong', '.w31-sec-copy.is-emphasis p']) {
    assert.ok(rule[1].includes(sel), `${sel} should be Medium`)
  }
  assert.match(rule[2], /font-weight:\s*500/)
  assert.match(rule[2], /font-family:\s*'Aktiv Grotesk'/)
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
