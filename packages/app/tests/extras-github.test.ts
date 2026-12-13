import { GraphqlResponseError } from '@octokit/graphql'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import {
  compareDefaultBranch,
  deleteBranchAtOid,
  fetchExtrasPr,
  isRefUpdateRejected
} from '../src/extras-github.ts'

const HEAD = 'a'.repeat(40)
const AFTER_MERGE = 'b'.repeat(40)

describe('pull request snapshot query', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('selects the timeline type through __typename, which a union allows', async () => {
    const fetch = vi.fn<(url: string | URL | Request, init?: RequestInit) => Promise<Response>>(
      () => Promise.resolve(Response.json({ data: { node: null } }))
    )
    vi.stubGlobal('fetch', fetch)

    await expect(fetchExtrasPr('token', 'PR_1', 'feature')).resolves.toBeNull()

    const payload = fetch.mock.calls[0][1]?.body
    expect(typeof payload).toBe('string')
    const body = JSON.parse(payload as string)
    expect(body.query).toContain('kind: __typename')
    expect(body.query).not.toContain('__typename: kind')
  })
})

describe('default branch comparison', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('uses the merge base and behind count to allow only fast-forward', async () => {
    const fetch = vi.fn<(url: string | URL | Request, init?: RequestInit) => Promise<Response>>(
      () =>
        Promise.resolve(
          Response.json({
            merge_base_commit: { sha: HEAD },
            base_commit: { sha: HEAD },
            ahead_by: 2,
            behind_by: 0,
            total_commits: 2
          })
        )
    )
    vi.stubGlobal('fetch', fetch)

    await expect(
      compareDefaultBranch('token', 'upstream/repo', 'me', 'main', 'main', HEAD, AFTER_MERGE)
    ).resolves.toEqual({ fastForward: true, forkOid: HEAD, upstreamOid: AFTER_MERGE })
  })

  it('rejects divergence when the merge base is not the fork head', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() =>
        Promise.resolve(
          Response.json({
            merge_base_commit: { sha: AFTER_MERGE },
            ahead_by: 1,
            behind_by: 2
          })
        )
      )
    )

    const result = await compareDefaultBranch(
      'token',
      'upstream/repo',
      'me',
      'main',
      'main',
      HEAD,
      AFTER_MERGE
    )
    expect(result?.fastForward).toBe(false)
  })
})

describe('conditional ref deletion', () => {
  it('recognizes GraphQL beforeOid and protection rejections', () => {
    const error = new GraphqlResponseError(
      { method: 'POST', url: 'https://api.github.com/graphql', headers: {} },
      {},
      {
        data: null,
        errors: [
          {
            type: 'UNPROCESSABLE',
            message: 'beforeOid does not match',
            path: ['updateRefs'],
            locations: [{ line: 1, column: 1 }],
            extensions: {}
          }
        ]
      }
    )
    expect(isRefUpdateRejected(error)).toBe(true)
  })

  afterEach(() => vi.unstubAllGlobals())

  it('sends beforeOid and the zero object id for an atomic ref deletion', async () => {
    const fetch = vi.fn<(url: string | URL | Request, init?: RequestInit) => Promise<Response>>(
      () => Promise.resolve(Response.json({ data: { updateRefs: { clientMutationId: null } } }))
    )
    vi.stubGlobal('fetch', fetch)

    await deleteBranchAtOid('token', 'REPO', 'feature', HEAD)

    const payload = fetch.mock.calls[0][1]?.body
    expect(typeof payload).toBe('string')
    const body = JSON.parse(payload as string)
    expect(body.variables).toEqual({
      repositoryId: 'REPO',
      refUpdates: [
        {
          name: 'refs/heads/feature',
          beforeOid: HEAD,
          afterOid: '0000000000000000000000000000000000000000',
          force: false
        }
      ]
    })
  })
})
