import { GraphqlResponseError } from '@octokit/graphql'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'

import {
  fastForwardBranch,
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

    await expect(fetchExtrasPr('token', 'PR_1', 'feature', true)).resolves.toBeNull()

    const payload = fetch.mock.calls[0][1]?.body
    expect(typeof payload).toBe('string')
    const body = JSON.parse(payload as string)
    expect(body.query).toContain('kind: __typename')
    expect(body.query).not.toContain('__typename: kind')
  })
})

describe('conditional ref updates', () => {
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

  it.each([
    {
      ref: 'feature',
      afterOid: '0'.repeat(40),
      update: () => deleteBranchAtOid('token', 'REPO', 'feature', HEAD)
    },
    {
      ref: 'develop',
      afterOid: AFTER_MERGE,
      update: () => fastForwardBranch('token', 'REPO', 'develop', HEAD, AFTER_MERGE)
    }
  ])(
    'checks the exact tip of $ref without forcing the update',
    async ({ ref, afterOid, update }) => {
      const fetch = vi.fn<(url: string | URL | Request, init?: RequestInit) => Promise<Response>>(
        () => Promise.resolve(Response.json({ data: { updateRefs: { clientMutationId: null } } }))
      )
      vi.stubGlobal('fetch', fetch)

      await update()
      expect(fetch).toHaveBeenCalledOnce()

      const payload = fetch.mock.calls[0][1]?.body
      expect(typeof payload).toBe('string')
      const body = JSON.parse(payload as string)
      expect(body.variables).toEqual({
        repositoryId: 'REPO',
        refUpdates: [
          {
            name: `refs/heads/${ref}`,
            beforeOid: HEAD,
            afterOid,
            force: false
          }
        ]
      })
    }
  )
})
