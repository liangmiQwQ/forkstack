import { stackTable } from '@schema'
import { and, db, desc, eq, isNotNull, isNull, sql } from 'void/db'
import { env } from 'void/env'

import { fetchPrSummaries } from './github.ts'
import { listArchivesWithoutSummaries } from './stack.ts'

export interface MergedStack {
  id: string
  repo: { baseRepo: string; headRepo: string }
  archivedAt: string
  prs: typeof stackTable.$inferSelect.mergedPrs
}

// Search the members inside the stack so pagination never splits a stack or hides its other PRs.
function matches(query: string) {
  const number = query.replace(/^#/, '')
  const term = query.toLowerCase()
  return sql`(
    instr(lower(${stackTable.baseRepo}), ${term}) > 0
    or instr(lower(${stackTable.headRepo}), ${term}) > 0
    or exists (
      select 1 from json_each(${stackTable.mergedPrs})
      where instr(lower(json_extract(value, '$.title')), ${term}) > 0
         or cast(json_extract(value, '$.number') as text) = ${number}
    )
  )`
}

export async function listMergedStacks(userId: string, limit: number, page = 1, query = '') {
  // A search can match a PR on any page. Ordinary visits only fill the visible archives.
  let incomplete = false
  if (query) {
    incomplete = !(await fillArchives(userId))
  }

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
        eq(stackTable.userId, userId),
        isNotNull(stackTable.archivedAt),
        query ? matches(query) : undefined
      )
    )
    .orderBy(desc(stackTable.archivedAt), desc(stackTable.id))
    .limit(limit + 1)
    .offset((page - 1) * limit)

  const stacks: MergedStack[] = rows.slice(0, limit).map(row => ({
    id: row.id,
    repo: row.repo,
    prs: row.prs,
    archivedAt: row.archivedAt!.toISOString()
  }))
  if (!query && stacks.some(stack => !stack.prs)) {
    await fillArchives(userId, stacks)
  }
  return { stacks, hasNext: rows.length > limit, incomplete }
}

// Archives created before we stored titles keep their original URL and date, even if GitHub is down.
async function fillArchives(userId: string, page?: MergedStack[]): Promise<boolean> {
  const missing = await listArchivesWithoutSummaries(
    userId,
    page?.map(stack => stack.id)
  )
  if (missing.length === 0) {
    return true
  }
  const ids = missing.flatMap(stack => stack.prs.map(pr => pr.id))
  const prs = await fetchPrSummaries(env.GITHUB_BOT_TOKEN, ids).catch(() => null)
  if (!prs) {
    return false
  }
  const byId = new Map(prs.map(pr => [pr.id, pr]))
  const writes = []
  for (const stack of missing) {
    const members = stack.prs.map(pr => byId.get(pr.id)).filter(pr => pr !== undefined)
    if (members.length !== stack.prs.length) {
      continue
    }
    const mergedPrs = members.map(({ number, title, url }) => ({ number, title, url }))
    const archive = and(
      eq(stackTable.id, stack.id),
      isNull(stackTable.mergedPrs),
      isNotNull(stackTable.archivedAt)
    )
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
