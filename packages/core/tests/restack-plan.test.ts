import { expect, it } from 'vite-plus/test'

import { findLayersBelow, planLayers, rebaseTargets } from '../src/restack-plan.ts'
import type { LayerState } from '../src/restack-plan.ts'

// A linear branch: `chain[0]` is the commit it starts from, which is not on the branch itself.
function layer(prId: string, chain: string[], pastHeads: string[] = []): LayerState {
  const commits = new Map(chain.slice(1).map((oid, i) => [oid, [chain[i]]]))
  return { prId, ref: `branch-${prId}`, headOid: chain.at(-1)!, commits, pastHeads }
}

it("finds only the layer's own commits after its parent was squashed and force-pushed", () => {
  const plans = planLayers(
    [
      layer('1', ['main', 'squashed'], ['old-1b']),
      layer('2', ['main', 'old-1a', 'old-1b', '2a', '2b'])
    ],
    0
  )

  expect(plans).toMatchObject([
    { prId: '1', baseOid: 'main', commits: [{ oid: 'squashed', parent: 'main' }] },
    {
      prId: '2',
      baseOid: 'old-1b',
      commits: [
        { oid: '2a', parent: 'old-1b' },
        { oid: '2b', parent: '2a' }
      ]
    }
  ])
})

it("finds the parent's current head when the layer was restacked by hand", () => {
  const plans = planLayers([layer('1', ['main', '1a']), layer('2', ['main', '1a', '2a'])], 0)

  expect(plans).toMatchObject([
    { commits: [{ oid: '1a' }] },
    { baseOid: '1a', commits: [{ oid: '2a' }] }
  ])
})

it('stops at a layer that never meets any commit its parent had', () => {
  const plans = planLayers(
    [layer('1', ['main', '1a']), layer('2', ['main', 'local-only', '2a'])],
    0
  )

  expect(plans).toEqual({ ambiguous: 1 })
})

it('plans only the open layers after the bottom was squash-merged, without the merged commits', () => {
  const plans = planLayers(
    [layer('1', ['main', '1a', '1b']), layer('2', ['main', '1a', '1b', '2a'])],
    1
  )

  expect(plans).toMatchObject([{ prId: '2', baseOid: '1b', commits: [{ oid: '2a' }] }])
})

it('leaves out a merge of the parent, and rebases the layer though nothing below it moved', () => {
  const parent = layer('1', ['main', '1a', '1b'])
  const child: LayerState = {
    prId: '2',
    ref: 'branch-2',
    headOid: '2b',
    pastHeads: [],
    commits: new Map([
      ['2a', ['1a']],
      ['merge', ['2a', '1b']],
      ['2b', ['merge']]
    ])
  }

  const plans = planLayers([parent, child], 0)
  if ('ambiguous' in plans) {
    throw new Error('Expected the parent merge to be planned')
  }
  expect(plans[1]).toMatchObject({
    baseOid: '1a',
    commits: [
      { oid: '2a', parent: '1a' },
      { oid: '2b', parent: 'merge' }
    ],
    flatten: { merge: 'merge', tip: '1b' }
  })
  expect(rebaseTargets(plans, 'main')).toEqual({ onMain: true, layersOnly: true })
})

it('leaves out merges of the base branch, and checks the layer against the newest one', () => {
  const bottom: LayerState = {
    prId: '1',
    ref: 'branch-1',
    headOid: '1b',
    pastHeads: [],
    commits: new Map([
      ['1a', ['main']],
      ['merge-1', ['1a', 'old-main']],
      ['merge-2', ['merge-1', 'new-main']],
      ['1b', ['merge-2']]
    ])
  }

  const plans = planLayers([bottom], 0)
  if ('ambiguous' in plans) {
    throw new Error('Expected the base branch merges to be planned')
  }
  expect(plans[0]).toMatchObject({
    baseOid: 'main',
    commits: [
      { oid: '1a', parent: 'main' },
      { oid: '1b', parent: 'merge-2' }
    ],
    flatten: { merge: 'merge-2', tip: 'main', main: 'new-main' }
  })
  expect(rebaseTargets(plans, 'new-main')).toEqual({ onMain: true, layersOnly: true })
})

it.each([
  { name: 'on its own', merges: [['2a', 'new-main']], tip: '1a' },
  {
    name: 'and its parent',
    merges: [
      ['2a', 'new-main'],
      ['merge-0', '1b']
    ],
    tip: '1b'
  }
])(
  'leaves out the merges of an upper layer that merged the base branch $name',
  ({ merges, tip }) => {
    const child: LayerState = {
      prId: '2',
      ref: 'branch-2',
      headOid: '2b',
      pastHeads: [],
      commits: new Map([
        ['2a', ['1a']],
        ...merges.map((parents, i) => [`merge-${i}`, parents] as const),
        ['2b', [`merge-${merges.length - 1}`]]
      ])
    }

    const plans = planLayers([layer('1', ['main', '1a', '1b']), child], 0)
    if ('ambiguous' in plans) {
      throw new Error('Expected the base branch merge to be planned')
    }
    expect(plans[1]).toMatchObject({
      baseOid: '1a',
      commits: [{ oid: '2a' }, { oid: '2b' }],
      flatten: { merge: `merge-${merges.length - 1}`, tip, main: 'new-main' }
    })
  }
)

it.each([
  { name: 'a branch other than the parent or the base branch', parents: ['2a', 'other'] },
  { name: 'several branches at once', parents: ['2a', '1a', 'new-main'] }
])('names the merge that stops planning when a layer merged $name', ({ parents }) => {
  const child: LayerState = {
    prId: '2',
    ref: 'branch-2',
    headOid: 'merge',
    pastHeads: [],
    commits: new Map([
      ['2a', ['1a']],
      ['other', ['main']],
      ['merge', parents]
    ])
  }

  expect(planLayers([layer('1', ['main', '1a']), child], 0)).toEqual({
    ambiguous: 1,
    merge: 'merge'
  })
})

it.each([
  { main: 'base', parent: 'a', merged: 0, onMain: false, layersOnly: false },
  { main: 'new-base', parent: 'a', merged: 0, onMain: true, layersOnly: false },
  { main: 'base', parent: 'old-a', merged: 0, onMain: true, layersOnly: true },
  { main: 'squashed-a', parent: 'a', merged: 1, onMain: true, layersOnly: true }
])('checks both rebase targets against $main and parent $parent (merged: $merged)', scenario => {
  const plans = planLayers(
    [layer('1', ['base', 'a'], ['old-a']), layer('2', ['base', scenario.parent, 'b'])],
    scenario.merged
  )
  if ('ambiguous' in plans) {
    throw new Error('Expected a linear stack')
  }
  expect(rebaseTargets(plans, scenario.main)).toEqual({
    onMain: scenario.onMain,
    layersOnly: scenario.layersOnly
  })
})

it('only rebases onto the base branch once the lowest open layer left its merged parent', () => {
  const plans = planLayers([layer('1', ['base', 'a']), layer('2', ['squashed-a', 'b'])], 1)
  if ('ambiguous' in plans) {
    throw new Error('Expected a linear stack')
  }

  expect(rebaseTargets(plans, 'new-base')).toEqual({ onMain: true, layersOnly: false })
})

it.each([
  { name: 'a commit was added to the bottom PR', bottom: layer('1', ['main', '1a', '1b']) },
  { name: 'the bottom PR was amended', bottom: layer('1', ['main', 'amended'], ['1a']) }
])('keeps the bottom PR while the one above still builds on it after $name', ({ bottom }) => {
  expect(findLayersBelow([bottom], layer('2', ['main', '1a', '2a']))).toEqual([bottom])
})

it('keeps only the layers the one above still builds on, and not one the stack moved off', () => {
  const left = layer('1', ['main', '1a'])
  const pushed = layer('2', ['main', 'rebased-2a', '2b'])

  expect(findLayersBelow([left, pushed], layer('3', ['main', 'rebased-2a', '3a']))).toEqual([
    pushed
  ])
})
