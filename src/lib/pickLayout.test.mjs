import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pickLayout } from './pickLayout.ts'

test('Webby horizontal report keeps the original horizontal layout', () => {
  assert.equal(pickLayout({ property: 'webby', template: 'horizontal' }), 'horizontal')
})
test('horizontal report with no property keeps the original layout', () => {
  assert.equal(pickLayout({ template: 'horizontal' }), 'horizontal')
})
test('Communicator horizontal report gets the Communicator layout', () => {
  assert.equal(pickLayout({ property: 'communicator', template: 'horizontal' }), 'communicator')
})
test('Communicator report with no template still gets the Communicator layout', () => {
  assert.equal(pickLayout({ property: 'communicator' }), 'communicator')
})
test('Communicator report set to vertical or map follows the editor', () => {
  assert.equal(pickLayout({ property: 'communicator', template: 'vertical' }), 'vertical')
  assert.equal(pickLayout({ property: 'communicator', template: 'map' }), 'map')
})
test('other properties route as before', () => {
  assert.equal(pickLayout({ property: 'anthem' }), 'vertical')
  assert.equal(pickLayout({ property: 'telly', template: 'vertical' }), 'vertical')
  assert.equal(pickLayout({ property: 'webby', template: 'map' }), 'map')
  assert.equal(pickLayout({ property: 'webby' }), 'horizontal')
})
test('Anthem horizontal report gets its own copy of the horizontal layout (6th Annual Anthem report)', () => {
  assert.equal(pickLayout({ property: 'anthem', template: 'horizontal' }), 'anthem-horizontal')
})
test('existing Anthem reports keep the vertical layout', () => {
  assert.equal(pickLayout({ property: 'anthem', template: 'vertical' }), 'vertical')
  assert.equal(pickLayout({ property: 'anthem' }), 'vertical')
  assert.equal(pickLayout({ property: 'anthem', template: 'map' }), 'map')
})
