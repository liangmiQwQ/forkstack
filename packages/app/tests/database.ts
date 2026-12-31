import { readFileSync, readdirSync } from 'node:fs'

import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { afterAll } from 'vite-plus/test'

export { and, asc, desc, eq, gt, inArray, isNotNull, isNull, lte, or, sql } from 'drizzle-orm'

// Each test file mocks void/db with its own migrated SQLite database.
export const sqlite = new Database(':memory:')

// D1 runs the statements in a batch in one transaction.
const batch = sqlite.transaction((queries: { toSQL: () => { sql: string; params: unknown[] } }[]) =>
  queries.map(query => {
    const { sql, params } = query.toSQL()
    const statement = sqlite.prepare(sql)
    return statement.reader ? statement.all(...params) : statement.run(...params)
  })
)
export const db = Object.assign(drizzle(sqlite), { batch })

const dir = new URL('../db/migrations/', import.meta.url)
for (const file of readdirSync(dir).toSorted()) {
  if (file.endsWith('.sql')) {
    sqlite.exec(readFileSync(new URL(file, dir), 'utf8'))
  }
}

afterAll(() => sqlite.close())
