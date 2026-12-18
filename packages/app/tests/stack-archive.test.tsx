import { readFileSync, readdirSync } from 'node:fs'

import { Hono } from 'hono'
import type { Handler } from 'hono'
import { renderToReadableStream } from 'react-dom/server'
import { afterAll, expect, it, vi } from 'vite-plus/test'
import type { CloudContext } from 'void'

import { actions } from '../pages/(app)/dashboard.server.ts'
import { loader } from '../pages/(app)/stacks/[id]/index.server.ts'
import type { Props } from '../pages/(app)/stacks/[id]/index.server.ts'
import StackPage from '../pages/(app)/stacks/[id]/index.tsx'

const sqlite = await vi.hoisted(async () => {
  const { default: Database } = await import('better-sqlite3')
  return new Database(':memory:')
})

vi.mock('void/db', async () => {
  const { drizzle } = await import('drizzle-orm/better-sqlite3')
  return { ...(await import('drizzle-orm')), db: drizzle(sqlite) }
})
vi.mock('void', async original => ({
  ...(await original<object>()),
  defer: (load: () => Promise<unknown>) => load()
}))
vi.mock('void/auth', () => ({ getUser: () => null, requireAuth: () => ({ id: 'owner' }) }))
vi.mock('void/env', () => ({ env: { GITHUB_BOT_TOKEN: 'bot' } }))
vi.mock('void/kv', () => ({
  kv: {
    map: () => ({ get: () => null, put: () => Promise.resolve(), delete: () => Promise.resolve() })
  }
}))
vi.mock('../src/restack-job.ts', () => ({}))
vi.mock('../src/github.ts', () => ({
  fetchPrsWithCounts: (_token: string, ids: string[]) =>
    Promise.resolve(
      ids.map(id => ({
        id,
        number: Number(id),
        title: `Step ${id}`,
        url: `https://github.com/upstream/repo/pull/${id}`,
        state: 'MERGED',
        baseRef: 'main',
        commits: []
      }))
    )
}))

afterAll(() => sqlite.close())

const app = new Hono()
  .get('/stacks/:id', async c => {
    const props = (await loader(c as CloudContext)) as Props
    const stream = await renderToReadableStream(<StackPage {...props} />)
    await stream.allReady
    return new Response(stream)
  })
  .post('/delete', actions.deleteStack as unknown as Handler, c => c.body(null, 204))

it('keeps an old stack public at its original URL until the owner deletes it', async () => {
  const dir = new URL('../db/migrations/', import.meta.url)
  for (const file of readdirSync(dir).toSorted()) {
    if (file.endsWith('.sql')) {
      sqlite.exec(readFileSync(new URL(file, dir), 'utf8'))
    }
  }
  sqlite.exec(`INSERT INTO user (id, name, email, emailVerified, createdAt, updatedAt)
    VALUES ('owner', 'Owner', 'owner@example.org', 1, 0, 0);
    INSERT INTO stack (id, userId, baseRepo, headRepo, createdAt, archivedAt)
    VALUES ('shared', 'owner', 'upstream/repo', 'owner/repo', 0, unixepoch('2025-01-01') * 1000);
    INSERT INTO stack_pr (prId, stackId, position, commentId)
    VALUES ('1', 'shared', 0, 'first'), ('2', 'shared', 1, 'second')`)

  const page = await app.request('/stacks/shared')
  expect(page.status).toBe(200)
  const html = await page.text()
  expect(html).toContain('Jan 1, 2025')
  expect(html).not.toContain('Deleted on')
  expect(html).toContain('Step 1')
  expect(html).toContain('Step 2')

  const deleted = await app.request('/delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stackId: 'shared' })
  })
  expect(deleted.status).toBe(204)
  expect((await app.request('/stacks/shared')).status).toBe(404)
})
