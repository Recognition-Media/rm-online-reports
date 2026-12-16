import { test } from 'node:test'
import assert from 'node:assert/strict'
import { routeForHost } from './hostRouting.ts'

test('Communicator host lands on /communicator', () => {
  assert.equal(routeForHost('reports.communicatorawards.com'), '/communicator')
})
test('existing hosts route as before', () => {
  assert.equal(routeForHost('reports.webbyawards.com'), '/webby')
  assert.equal(routeForHost('reports.anthemawards.com'), '/anthem')
  assert.equal(routeForHost('reports.lovieawards.com'), '/lovie')
  assert.equal(routeForHost('reports.tellyawards.com'), '/telly')
})
test('unknown hosts fall back to /anthem', () => {
  assert.equal(routeForHost('localhost'), '/anthem')
})
