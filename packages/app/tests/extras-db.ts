import { readFileSync, readdirSync } from 'node:fs'

import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { afterAll, beforeAll, beforeEach } from 'vite-plus/test'

export { and, asc, desc, eq, inArray, isNotNull, isNull, lte, or, sql } from 'drizzle-orm'

export const sqlite = new Database(':memory:')
export const db = drizzle(sqlite)

beforeAll(() => {
  const dir = new URL('../db/migrations/', import.meta.url)
  for (const file of readdirSync(dir).toSorted()) {
    if (file.endsWith('.sql')) {
      sqlite.exec(readFileSync(new URL(file, dir), 'utf8'))
    }
  }
  sqlite.exec(`INSERT INTO user (id, name, email, emailVerified, createdAt, updatedAt)
    VALUES ('user', 'User', 'a@example.org', 1, 0, 0), ('other', 'Other', 'b@example.org', 1, 0, 0)`)
})

beforeEach(() => {
  sqlite.exec('DELETE FROM extras_pr; DELETE FROM extras_fork; DELETE FROM stack')
})

afterAll(() => {
  sqlite.close()
})
