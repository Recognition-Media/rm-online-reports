import { test } from 'node:test'
import assert from 'node:assert/strict'
import { navStops, currentStop } from './navStops.ts'
import { content } from '../reports/w31/content.ts'

test('the nav lists every report section, then the map and Takeaways, numbered n / total', () => {
  const stops = navStops(content)
  assert.deepEqual(stops.map((s) => s.label), [
    'Too Many Tabs', 'The Numbers Game', 'The Era of Optimization-Maxxing', 'Still, Read the Room',
    'Work Worth Passing On', 'Why Being Memorable Matters', 'The Memory Map', 'Takeaways',
  ])
  assert.deepEqual(stops.map((s) => s.number), ['1', '2', '3', '4', '5', '6', '', ''])
  assert.deepEqual(stops.map((s) => s.target), [
    'section-attention', 'section-metrics', 'section-optimization', 'section-listening', 'section-signals', 'section-why-memorable', 'map-intro', 'takeaways',
  ])
  assert.equal(stops[2].color, 'var(--w31-green)')
})

test('the current stop is the last one whose top has passed the reading line; none before the first', () => {
  const tops = [1000, 2000, 3000]
  assert.equal(currentStop(tops, 400), -1, 'still above Section 1')
  assert.equal(currentStop(tops, 1000), 0)
  assert.equal(currentStop(tops, 2500), 1)
  assert.equal(currentStop(tops, 9000), 2)
})
