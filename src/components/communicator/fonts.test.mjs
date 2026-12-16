import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fontFaceCss } from './fonts.ts'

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
test('all six weights are declared', () => {
  assert.equal(fontFaceCss('').match(/@font-face/g).length, 6)
})
