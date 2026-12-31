import { afterEach, beforeEach, expect, it, vi } from 'vite-plus/test'

import { approveLogin, findLogin, startLogin, takeApprovedLogin } from '../src/cli-login.ts'
import { sha256 } from '../src/hash.ts'
import { sqlite } from './database.ts'

vi.mock('void/db', () => import('./database.ts'))

beforeEach(() => {
  sqlite.exec(
    "insert into user (id, name, email, emailVerified, createdAt, updatedAt) values ('user', 'Me', 'me@example.com', 1, 0, 0)"
  )
})

afterEach(() => {
  sqlite.exec('delete from cli_login; delete from user')
  vi.useRealTimers()
})

it('waits on a pending login only with its secret, which it never stores', async () => {
  const { id, secret, code } = await startLogin()

  expect(code).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/)
  expect(JSON.stringify(sqlite.prepare('select * from cli_login').all())).not.toContain(secret)
  await expect(findLogin(id)).resolves.toMatchObject({ code })
  await expect(takeApprovedLogin(id, secret)).resolves.toBeNull()
  await expect(takeApprovedLogin(id, 'guess')).resolves.toBeUndefined()
})

it('remembers who approved a login, and lets only the first poll take the token', async () => {
  const { id, secret } = await startLogin()

  await expect(approveLogin(id, 'user')).resolves.toBe(true)
  await expect(findLogin(id)).resolves.toMatchObject({ userId: 'user' })
  await expect(takeApprovedLogin(id, 'guess')).resolves.toBeUndefined()
  const polls = await Promise.all([takeApprovedLogin(id, secret), takeApprovedLogin(id, secret)])
  const tokens = polls.filter(token => typeof token === 'string')
  expect(tokens).toHaveLength(1)
  expect(polls).toContain(undefined)
  expect(sqlite.prepare('select tokenHash, userId from cli_token').all()).toEqual([
    { tokenHash: await sha256(tokens[0]), userId: 'user' }
  ])
  await expect(findLogin(id)).resolves.toBeNull()
})

it('does not let a second account take over an approved login', async () => {
  const { id } = await startLogin()

  await expect(approveLogin(id, 'user')).resolves.toBe(true)
  await expect(approveLogin(id, 'other')).resolves.toBe(false)
  await expect(findLogin(id)).resolves.toMatchObject({ userId: 'user' })
})

it('forgets a login after it expires', async () => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-11-30T12:00:00Z'))
  const { id, secret } = await startLogin()

  vi.setSystemTime(new Date('2026-11-30T12:10:01Z'))
  await expect(findLogin(id)).resolves.toBeNull()
  await expect(takeApprovedLogin(id, secret)).resolves.toBeUndefined()
})
