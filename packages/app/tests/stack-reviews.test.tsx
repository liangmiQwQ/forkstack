import { renderToReadableStream } from 'react-dom/server'
import { afterEach, expect, it, vi } from 'vite-plus/test'

import type { Props } from '../pages/(app)/stacks/[id]/index.server.ts'
import StackPage from '../pages/(app)/stacks/[id]/index.tsx'
import { fetchPrsWithCounts } from '../src/github.ts'

const repo = { baseRepo: 'org/repo', headRepo: 'user/repo' }

function pr(number: number, reviewDecision: string | null, reviews: string[], hasNextPage = false) {
  return {
    id: String(number),
    number,
    title: `Step ${number}`,
    state: 'OPEN',
    isDraft: false,
    baseRepository: { nameWithOwner: repo.baseRepo },
    headRepository: { nameWithOwner: repo.headRepo },
    baseRefName: 'main',
    commits: { nodes: [] },
    lastCommit: { nodes: [] },
    comments: { totalCount: 0 },
    reviewDecision,
    latestOpinionatedReviews: {
      nodes: reviews.map(state => ({ state })),
      pageInfo: { hasNextPage }
    }
  }
}

afterEach(() => vi.restoreAllMocks())

async function renderStack(nodes: ReturnType<typeof pr>[]) {
  vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(Response.json({ data: { nodes } }))
  const prs = await fetchPrsWithCounts(
    'token',
    nodes.map(node => node.id)
  )
  const github = Promise.resolve({
    prs: prs.map(item => Object.assign(item, { reviewUrl: null })),
    notice: { kind: 'current' as const, label: 'Up to date' },
    canRebase: false
  })
  const stream = await renderToReadableStream(
    <StackPage
      stackId='stack'
      repo={repo}
      prCount={prs.length}
      revision={null}
      owner={{ name: 'Owner', login: null, image: null }}
      archivedAt={null}
      signedIn={false}
      github={github as Props['github']}
    />
  )
  await stream.allReady
  return new Response(stream).text()
}

// #112: GitHub showed an approval, but the stack showed 0 of 3 and no label on the PR.
it('counts and labels a writer approval when GitHub returns no review decision', async () => {
  const html = await renderStack([
    pr(1, null, ['APPROVED']),
    pr(2, null, []),
    pr(3, 'REVIEW_REQUIRED', ['APPROVED'])
  ])

  expect(html).toContain('1 of 3')
  expect(html).toMatch(/Step 1.*>Approved</)
  expect(html).toContain('Review required')
})

it('keeps change requests visible and never infers approval from incomplete reviews', async () => {
  const html = await renderStack([
    pr(1, null, ['APPROVED', 'CHANGES_REQUESTED']),
    pr(2, 'CHANGES_REQUESTED', ['APPROVED']),
    pr(3, null, ['APPROVED'], true)
  ])

  expect(html.match(/Changes requested/g)).toHaveLength(2)
  expect(html).toContain('0 of 3')
})
