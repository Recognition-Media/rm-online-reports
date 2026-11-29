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
