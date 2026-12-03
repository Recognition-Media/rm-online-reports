import { test } from 'node:test'
import assert from 'node:assert/strict'
import { groupByProject } from './memoryGroups.ts'

test('memories naming the same project are shown once, with every person’s words under it, in first-seen order', () => {
  const g = groupByProject([
    { project: 'Coinbase ad', why: 'A', by: 'X' },
    { project: 'Jacquemus', why: 'B', by: 'Y' },
    { project: 'Coinbase ad', why: 'C', by: 'Z' },
  ])
  assert.deepEqual(g.map((x) => x.project), ['Coinbase ad', 'Jacquemus'])
  assert.deepEqual(g[0].voices, [{ why: 'A', by: 'X' }, { why: 'C', by: 'Z' }])
})

test('Craft’s full list has no repeated project', async () => {
  const { themes } = await import('./themes.ts')
  const g = groupByProject(themes.find((t) => t.id === 'craft').allMemories)
  assert.equal(new Set(g.map((x) => x.project)).size, g.length)
  assert.equal(g.find((x) => x.project === 'Bad Bunny’s Super Bowl halftime show').voices.length, 3)
})
