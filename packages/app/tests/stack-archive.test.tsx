import { readFileSync, readdirSync } from 'node:fs'

import type { PullRequest } from '@forkstack/core/discovery'
import { Hono } from 'hono'
import type { Handler } from 'hono'
import type { ReactNode } from 'react'
import { renderToReadableStream } from 'react-dom/server'
import { afterAll, beforeAll, beforeEach, expect, it, vi } from 'vite-plus/test'
import type { CloudContext } from 'void'

import { actions, loader as dashboard } from '../pages/(app)/dashboard.server.ts'
import type { Props as DashboardProps } from '../pages/(app)/dashboard.server.ts'
import DashboardPage from '../pages/(app)/dashboard.tsx'
import { loader as historyLoader } from '../pages/(app)/dashboard/history.server.ts'
import type { Props as HistoryProps } from '../pages/(app)/dashboard/history.server.ts'
import HistoryPage from '../pages/(app)/dashboard/history.tsx'
import { head, loader } from '../pages/(app)/stacks/[id]/index.server.ts'
import type { Props } from '../pages/(app)/stacks/[id]/index.server.ts'
import StackPage from '../pages/(app)/stacks/[id]/index.tsx'
import { GET as preview } from '../routes/stacks/[id]/preview.png.ts'
import { fetchPrSummaries, updateComment } from '../src/github.ts'
import { saveMembers, unlinkPrs } from '../src/stack-link.ts'
import { getStack, replaceStackPrs } from '../src/stack.ts'

const sqlite = await vi.hoisted(async () => {
  const { default: Database } = await import('better-sqlite3')
  return new Database(':memory:')
})

const { readSnapshot, defer } = vi.hoisted(() => ({
  readSnapshot: vi.fn(),
  defer: vi.fn((load: () => Promise<unknown>) => load())
}))

vi.mock('void/db', async () => {
  const { drizzle } = await import('drizzle-orm/better-sqlite3')
  // D1 runs the statements in a batch in one transaction.
  const batch = sqlite.transaction(
    (queries: { toSQL: () => { sql: string; params: unknown[] } }[]) =>
      queries.map(query => {
        const { sql, params } = query.toSQL()
        const statement = sqlite.prepare(sql)
        return statement.reader ? statement.all(...params) : statement.run(...params)
      })
  )
  return { ...(await import('drizzle-orm')), db: Object.assign(drizzle(sqlite), { batch }) }
})
vi.mock('void', async original => ({ ...(await original<object>()), defer }))
vi.mock('void/auth', () => ({ getUser: () => null, requireAuth: () => ({ id: 'owner' }) }))
vi.mock('void/client', () => ({}))
vi.mock('@void/react', () => ({
  Form: ({ children }: { children: ReactNode }) => children,
  Link: ({ children, href }: { children: ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
  useRouter: () => ({}),
  useForm: () => ({ pending: false })
}))
vi.mock('../src/account.ts', () => ({ getGithubToken: () => Promise.resolve('token') }))
vi.mock('void/env', () => ({ env: { GITHUB_BOT_TOKEN: 'bot' } }))
// Inspect what the image renderer receives without requiring a Browser Run binding.
vi.mock('void/image', () => ({ renderOgImage: async (card: unknown) => String(await card) }))
vi.mock('void/kv', () => ({
  kv: {
    map: () => ({
      get: readSnapshot,
      put: () => Promise.resolve(),
      delete: () => Promise.resolve()
    })
  }
}))
vi.mock('../src/restack-job.ts', () => ({
  restackIfMerged: () => Promise.resolve(),
  readRestackStatus: () => Promise.resolve(null)
}))
vi.mock('../src/github.ts', () => ({
  updateComment: vi.fn(),
  deleteComment: vi.fn(),
  fetchPrSummaries: vi.fn((_token: string, ids: string[]) => Promise.resolve(ids.map(pr))),
  fetchRestackState: () => Promise.resolve(null),
  fetchPrsWithCounts: (_token: string, ids: string[]) =>
    Promise.resolve(ids.filter(id => id !== 'missing').map(pr)),
  fetchPrs: (_token: string, ids: string[]) =>
    ids.includes('1')
      ? Promise.reject(new Error('Repository unavailable'))
      : Promise.resolve(ids.map(pr))
}))

function pr(id: string): PullRequest {
  return {
    id,
    number: Number(id),
    title: `Step ${id}`,
    url: `https://github.com/upstream/repo/pull/${id}`,
    state: Number(id) <= 2 ? 'MERGED' : 'OPEN',
    mergedAt: Number(id) > 0 && Number(id) <= 2 ? `2026-02-0${id}T12:00:00Z` : null,
    baseRepo: 'upstream/repo',
    headRepo: 'owner/repo',
    baseRef: 'main',
    headRef: `branch-${id}`,
    headOid: id,
    isDraft: false,
    reviewDecision: null,
    checks: null,
    updatedAt: '',
    comments: 0,
    commits: []
  }
}

afterAll(() => sqlite.close())

async function render(page: ReactNode) {
  const stream = await renderToReadableStream(page)
  await stream.allReady
  return new Response(stream)
}

const app = new Hono()
  .get('/dashboard', async c => {
    const props = (await dashboard(c as CloudContext)) as DashboardProps
    return render(<DashboardPage {...props} />)
  })
  .get('/dashboard/history', async c => {
    const props = (await historyLoader(c as CloudContext)) as HistoryProps
    return render(<HistoryPage {...props} />)
  })
  .get('/stacks/:id', async c => {
    const props = (await loader(c as CloudContext)) as Props
    return render(<StackPage {...props} />)
  })
  .get('/stacks/:id/preview.png', preview as unknown as Handler)
  .post('/delete', actions.deleteStack as unknown as Handler, c => c.body(null, 204))

function deleteSharedStack() {
  return app.request('/delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stackId: 'shared' })
  })
}

beforeAll(() => {
  const dir = new URL('../db/migrations/', import.meta.url)
  for (const file of readdirSync(dir).toSorted()) {
    if (file.endsWith('.sql')) {
      sqlite.exec(readFileSync(new URL(file, dir), 'utf8'))
    }
  }
  sqlite.exec(`INSERT INTO user (id, name, email, emailVerified, createdAt, updatedAt)
    VALUES ('owner', 'Owner', 'owner@example.org', 1, 0, 0)`)
})

beforeEach(() => {
  vi.resetAllMocks()
  sqlite.exec(`DELETE FROM stack;
    INSERT INTO stack (id, userId, baseRepo, headRepo, createdAt, archivedAt)
    VALUES ('shared', 'owner', 'upstream/repo', 'owner/repo', 0, NULL);
    INSERT INTO stack_pr (prId, stackId, position, commentId)
    VALUES ('1', 'shared', 0, 'first'), ('2', 'shared', 1, 'second')`)
})

// Crawlers read the head before the deferred review and rebase controls are rendered.
const crawler = new Hono().get('/stacks/:id', async c => {
  defer.mockResolvedValueOnce(null)
  const props = (await loader(c as CloudContext)) as Props
  const meta = head(c as CloudContext, props)?.meta
  return c.json({
    og: meta?.find(tag => tag.property === 'og:image')?.content,
    twitter: meta?.find(tag => tag.name === 'twitter:image')?.content,
    twitterTitle: meta?.find(tag => tag.name === 'twitter:title')?.content
  })
})

async function previewUrls() {
  const response = await crawler.request('/stacks/shared')
  expect(response.status).toBe(200)
  return response.json<{ og: string; twitter: string; twitterTitle: string }>()
}

it('refreshes both preview layouts as the stack merges, even with a stale snapshot', async () => {
  const prs = [
    { ...pr('1'), state: 'OPEN' },
    { ...pr('2'), state: 'OPEN' }
  ]
  readSnapshot.mockReturnValue({ fetchedAt: Date.now(), prs })

  const open = await previewUrls()
  expect(open.twitter).not.toBe(open.og)
  expect(open.twitterTitle).toBe('2 PRs in repo')
  prs[0].comments++
  expect(await previewUrls()).toEqual(open)

  prs[0].state = 'MERGED'
  const partial = await previewUrls()
  expect(partial.og).not.toBe(open.og)
  expect(partial.twitter).not.toBe(open.twitter)

  // The database has seen the last merge but this region still has an open PR in KV.
  sqlite.exec("UPDATE stack SET archivedAt = unixepoch('2025-01-01') * 1000")
  const archived = await previewUrls()
  expect(archived.og).not.toBe(partial.og)
  expect(archived.twitter).not.toBe(partial.twitter)

  const og = await app.request(archived.og)
  const twitter = await app.request(archived.twitter)
  const cards = await Promise.all([og.text(), twitter.text()])
  for (const card of cards) {
    expect(card.match(/>Merged</g)).toHaveLength(2)
  }
  expect(cards[0]).toMatch(/<footer>.*2 pull requests/s)
  expect(cards[1]).toMatch(/2 pull requests.*<\/header>/s)
  const previous = await app.request(partial.twitter)
  expect(previous.headers.get('location')).toBe(new URL(archived.twitter, 'http://localhost').href)
})

it('keeps an archived stack public at its original URL after a stale unlink request', async () => {
  sqlite.exec(`UPDATE stack SET archivedAt = unixepoch('2025-01-01') * 1000`)
  const page = await app.request('/stacks/shared')
  expect(page.status).toBe(200)
  const html = await page.text()
  expect(html).toContain('Jan 1, 2025')
  expect(html).not.toContain('Deleted on')
  expect(html).toContain('Step 1')
  expect(html).toContain('Step 2')
  expect(updateComment).not.toHaveBeenCalled()

  const deleted = await deleteSharedStack()
  expect(deleted.status).toBe(409)
  expect((await app.request('/stacks/shared')).status).toBe(200)
})

it('retries a failed final comment on the next visit and then leaves the archive read-only', async () => {
  vi.mocked(updateComment).mockResolvedValueOnce().mockRejectedValueOnce(new Error('Try again'))
  const pending = await app.request('/stacks/shared')
  const html = await pending.text()
  expect(html).toContain('Step 2')
  expect(html).toContain('Archive pending')
  expect((await getStack('shared'))?.archivedAt).toBeNull()

  vi.mocked(updateComment).mockClear()
  const retried = await app.request('/stacks/shared')
  expect(await retried.text()).toContain('Archived on')
  expect(updateComment).toHaveBeenLastCalledWith(
    'bot',
    'second',
    expect.stringContaining('Every PR in this stack has merged.')
  )
  expect((await getStack('shared'))?.archivedAt).toBeInstanceOf(Date)

  const dashboardHtml = await (await app.request('/dashboard')).text()
  expect(dashboardHtml).toContain('href="/dashboard/history"')
  expect(dashboardHtml).toContain('No active stacks')
  expect(dashboardHtml).not.toContain('Step 1')
  expect(dashboardHtml).toContain('Link a stack')
  expect(dashboardHtml).not.toContain('No stacks yet')
  expect(dashboardHtml).not.toContain('Unlink')

  const history = await (await app.request('/dashboard/history')).text()
  expect(history).toContain('February 2026')
  expect(history).toContain('Feb 2, 2026')
  expect(history).toContain('Step 1')
  expect(history).not.toContain('Unlink')
  expect(fetchPrSummaries).not.toHaveBeenCalled()

  vi.mocked(updateComment).mockClear()
  await app.request('/stacks/shared')
  expect(updateComment).not.toHaveBeenCalled()
})

it('keeps a newly added open PR active when the old members finish merging', async () => {
  const stack = (await getStack('shared'))!
  vi.mocked(updateComment).mockImplementationOnce(async () => {
    await replaceStackPrs(stack, ['1', '2', '3'].map(pr))
  })
  await app.request('/stacks/shared')
  const current = await getStack('shared')
  expect(current?.prs).toEqual([...stack.prs, { id: '3', commentId: null }])
  expect(current?.archivedAt).toBeNull()
})

it('does not finalize comments or archive when GitHub omits a member', async () => {
  sqlite.exec(`INSERT INTO stack_pr (prId, stackId, position) VALUES ('missing', 'shared', 2)`)
  await app.request('/stacks/shared')
  expect(updateComment).not.toHaveBeenCalled()
  expect((await getStack('shared'))?.archivedAt).toBeNull()
})

it('rejects in-flight membership changes if the archive was saved first', async () => {
  sqlite.exec(`INSERT INTO stack_pr (prId, stackId, position) VALUES ('0', 'shared', -1)`)
  const stack = (await getStack('shared'))!
  await app.request('/stacks/shared')
  await expect(saveMembers('owner', stack, ['0', '1', '2', '3'].map(pr))).rejects.toMatchObject({
    status: 409
  })
  await expect(unlinkPrs(stack, ['0'])).rejects.toMatchObject({ status: 409 })
  expect((await getStack('shared'))?.prs).toEqual(stack.prs)
})

it('keeps older archives off the dashboard and loads missing titles only in History', async () => {
  sqlite.exec(`UPDATE stack SET archivedAt = unixepoch('2025-01-01') * 1000;
    INSERT INTO stack (id, userId, baseRepo, headRepo, createdAt)
    VALUES ('active', 'owner', 'upstream/repo', 'owner/repo', 1);
    INSERT INTO stack_pr (prId, stackId, position)
    VALUES ('3', 'active', 0), ('4', 'active', 1)`)
  vi.mocked(fetchPrSummaries).mockRejectedValueOnce(new Error('Repository unavailable'))
  const html = await (await app.request('/dashboard')).text()
  expect(html).toContain('Step 3')
  expect(html).toContain('Step 4')
  expect(html).toContain('href="/dashboard/history"')
  expect(html).not.toContain('Recently merged')
  expect(html).not.toContain('href="/stacks/shared"')
  expect(fetchPrSummaries).not.toHaveBeenCalled()

  const history = await (await app.request('/dashboard/history')).text()
  expect(history).toContain('Jan 1, 2025')
  expect(history).toContain('href="/stacks/shared"')
  expect(history).toContain('Pull requests unavailable')
  expect(history).not.toContain('Step 3')
  expect(history).not.toContain('Delete this stack')

  const found = await app.request('/dashboard/history?q=%232')
  expect(await found.text()).toContain('Step 1')
  vi.mocked(fetchPrSummaries).mockClear()
  expect(await (await app.request('/dashboard/history')).text()).toContain('Step 2')
  expect(fetchPrSummaries).not.toHaveBeenCalled()
})

it('groups history by month, pages by stack and matches any PR without crossing accounts', async () => {
  sqlite.exec(`DELETE FROM stack;
    INSERT INTO user (id, name, email, emailVerified, createdAt, updatedAt)
    VALUES ('other', 'Other', 'other@example.org', 1, 0, 0)`)
  const insert = sqlite.prepare(`INSERT INTO stack
    (id, userId, baseRepo, headRepo, createdAt, archivedAt, mergedPrs)
    VALUES (?, ?, 'upstream/project', 'owner/project', 0, ?, ?)`)
  for (let i = 1; i <= 12; i++) {
    const prs = [1, 2, 3].map(step => {
      const { number, title, url } = pr(String(i * 10 + step))
      return { number, title, url }
    })
    const archivedAt = Date.UTC(2026, 1, i - 9)
    insert.run(`stack-${i}`, i === 12 ? 'other' : 'owner', archivedAt, JSON.stringify(prs))
  }

  const first = await (await app.request('/dashboard/history')).text()
  expect(first.match(/href="\/stacks\/stack-\d+"/g)).toHaveLength(10)
  expect(first.match(/(?:January|February) 2026/g)).toEqual(['February 2026', 'January 2026'])
  expect(first).toMatch(/February 2026.*stack-11.*stack-10.*January 2026.*stack-9/s)
  expect(first).not.toContain('stack-12')
  const page = await (await app.request('/dashboard/history?q=PROJECT&page=2')).text()
  expect(page).toContain('Step 11')
  expect(page).not.toContain('Step 21')
  for (const query of ['%2382', 'step%2082']) {
    const result = await (await app.request(`/dashboard/history?q=${query}`)).text()
    expect(result).toMatch(/Step 83.*Step 82.*Step 81/s)
    expect(result).not.toContain('Step 91')
  }
  const hidden = await app.request('/dashboard/history?q=%23122')
  expect(await hidden.text()).toContain('No matching stacks')
})

it('explains when stacks appear in an empty history', async () => {
  const history = await (await app.request('/dashboard/history')).text()
  expect(history).toContain('No merged stacks yet')
  expect(history).toContain('href="/dashboard"')
  expect(history).not.toContain('href="/stacks/shared"')
})

it('still unlinks an active stack and offers onboarding when nothing remains', async () => {
  expect((await deleteSharedStack()).status).toBe(204)
  expect(await getStack('shared')).toBeNull()
  const onboarding = await (await app.request('/dashboard')).text()
  expect(onboarding).toContain('No stacks yet')
  expect(onboarding).toContain('href="/tutorial"')
})
