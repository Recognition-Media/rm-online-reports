import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { fontFaceCss } from './fonts.ts'

const publicDir = join(dirname(fileURLToPath(import.meta.url)), '../../../public')

test('font URLs sit at the site root on the live site', () => {
  const css = fontFaceCss('')
  assert.match(css, /url\('\/communicator\/fonts\/Poppins-Regular\.woff2'\)/)
})
test('font URLs follow the preview base path', () => {
  const css = fontFaceCss('/preview/my-branch')
  assert.match(css, /url\('\/preview\/my-branch\/communicator\/fonts\/Poppins-Regular\.woff2'\)/)
  assert.match(css, /url\('\/preview\/my-branch\/communicator\/fonts\/Avenir-Black-03\.woff2'\)/)
  assert.doesNotMatch(css, /url\('\/communicator\//)
})
test('all nine faces are declared (Poppins, Avenir, Unbounded)', () => {
  assert.equal(fontFaceCss('').match(/@font-face/g).length, 9)
})
test('every declared font file exists in public/', () => {
  for (const [, path] of fontFaceCss('').matchAll(/url\('([^']+)'\)/g)) {
    assert.ok(existsSync(join(publicDir, path)), `missing ${path}`)
  }
})
