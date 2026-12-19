import { stackTable } from '@schema'
import { defineHandler, defineHead } from 'void'
import type { InferProps } from 'void'
import { requireAuth } from 'void/auth'
import { and, db, desc, eq, isNotNull, isNull, sql } from 'void/db'
import { env } from 'void/env'

import { fetchPrSummaries } from '../../../src/github.ts'
import { listArchivesWithoutSummaries } from '../../../src/stack.ts'

export type Props = InferProps<typeof loader>

const PAGE_SIZE = 10
const MONTH = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' })

export const head = defineHead(() => ({ title: 'Stack history' }))

export const loader = defineHandler(async c => {
  const user = requireAuth(c, { throwRedirect: '/login' })
  const query = c.req.query('q')?.trim() ?? ''
  const requested = Number(c.req.query('page'))
  const page = requested > 0 && Number.isSafeInteger(requested) ? requested : 1

  // A search can match an older PR on any page. Browsing only needs the visible stacks.
  const incomplete = query !== '' && !(await fillSummaries(user.id))
  const rows = await db
    .select({
      id: stackTable.id,
      repo: { baseRepo: stackTable.baseRepo, headRepo: stackTable.headRepo },
      archivedAt: stackTable.archivedAt,
      prs: stackTable.mergedPrs
    })
    .from(stackTable)
    .where(
      and(
        eq(stackTable.userId, user.id),
        isNotNull(stackTable.archivedAt),
        query ? matches(query) : undefined
      )
    )
    .orderBy(desc(stackTable.archivedAt), desc(stackTable.id))
    .limit(PAGE_SIZE + 1)
    .offset((page - 1) * PAGE_SIZE)

  const stacks = rows.slice(0, PAGE_SIZE).map(({ id, repo, prs, archivedAt }) => ({
    id,
    repo,
    prs,
    month: MONTH.format(archivedAt!),
    archivedAt: archivedAt!.toISOString()
  }))
  if (!query && stacks.some(stack => !stack.prs)) {
    await fillSummaries(user.id, stacks)
  }
  const q = query === '' ? undefined : query
  return {
    stacks,
    query,
    page,
    incomplete,
    previous: page > 1 ? { q, page: page - 1 } : null,
    next: rows.length > PAGE_SIZE ? { q, page: page + 1 } : null
  }
})

// Match the whole stack so the other PRs stay visible and pagination never splits a stack.
function matches(query: string) {
  const term = query.toLowerCase()
  return sql`(
    instr(lower(${stackTable.baseRepo}), ${term}) > 0
    or instr(lower(${stackTable.headRepo}), ${term}) > 0
    or exists (
      select 1 from json_each(${stackTable.mergedPrs})
      where instr(lower(json_extract(value, '$.title')), ${term}) > 0
         or cast(json_extract(value, '$.number') as text) = ${query.replace(/^#/, '')}
    )
  )`
}

// Only archives created before PR summaries were stored need this GitHub read.
async function fillSummaries(userId: string, page?: Props['stacks']): Promise<boolean> {
  const missing = await listArchivesWithoutSummaries(
    userId,
    page?.map(stack => stack.id)
  )
  if (missing.length === 0) {
    return true
  }

  const ids = missing.flatMap(stack => stack.prs.map(pr => pr.id))
  const prs = await fetchPrSummaries(env.GITHUB_BOT_TOKEN, ids).catch(() => [])
  const byId = new Map(prs.map(pr => [pr.id, pr]))
  const writes = []
  for (const stack of missing) {
    const members = stack.prs.map(pr => byId.get(pr.id)).filter(pr => pr !== undefined)
    if (members.length !== stack.prs.length) {
      continue
    }
    const mergedPrs = members.map(({ number, title, url }) => ({ number, title, url }))
    const archive = and(eq(stackTable.id, stack.id), isNull(stackTable.mergedPrs))
    writes.push(db.update(stackTable).set({ mergedPrs }).where(archive))
    const visible = page?.find(row => row.id === stack.id)
    if (visible) {
      visible.prs = mergedPrs
    }
  }
  if (writes.length > 0) {
    const [first, ...rest] = writes
    await db.batch([first, ...rest])
  }
  return writes.length === missing.length
}
