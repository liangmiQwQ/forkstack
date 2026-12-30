import { cliLoginTable, cliTokenTable, signingKeyTable } from '@schema'
import { Hono } from 'hono'
import type { Handler } from 'hono'
import { afterEach, beforeEach, expect, it, vi } from 'vite-plus/test'

import { loader as login } from '../pages/login.server.ts'
import { loader as cliStep } from '../pages/onboarding/cli.server.ts'
import { loader as signingStep } from '../pages/onboarding/signing.server.ts'
import { generateSigningKey } from '../src/signing.ts'
import { db, sqlite } from './database.ts'

const USER = { id: 'me', name: 'Me', login: 'me' }

vi.mock('void/db', () => import('./database.ts'))
vi.mock('void/env', () => ({ env: { SIGNING_KEY_SECRET: 'secret' } }))
vi.mock('void/auth', () => ({ getUser: () => null, requireAuth: () => USER }))
vi.mock('../src/account.ts', () => ({ getGithubToken: () => Promise.resolve('token') }))

const app = new Hono()
for (const [path, loader] of Object.entries({
  '/login': login,
  '/cli': cliStep,
  '/signing': signingStep
})) {
  app.get(path, async c => c.json(await (loader as unknown as Handler)(c, () => Promise.resolve())))
}

async function load(path: string): Promise<unknown> {
  return (await app.request(path)).json()
}

beforeEach(() => {
  const insert = sqlite.prepare(
    'insert into user (id, name, email, emailVerified, createdAt, updatedAt) values (?, ?, ?, 1, 0, 0)'
  )
  insert.run('me', 'Me', 'me@example.com')
  insert.run('other', 'Other', 'other@example.com')
})

afterEach(() => {
  sqlite.exec('delete from user')
  vi.restoreAllMocks()
})

it('sends new accounts to onboarding, unless they signed in for a certain page', async () => {
  expect(await load('/login')).toMatchObject({ next: '/dashboard', newUserNext: '/onboarding' })
  expect(await load('/login?next=/cli/authorize/1')).toMatchObject({
    newUserNext: '/cli/authorize/1'
  })
})

it('shows the CLI as signed in from the approval on, for that user only', async () => {
  await db.insert(cliTokenTable).values({ tokenHash: 'other', userId: 'other' })
  expect(await load('/cli')).toEqual({ signedIn: false })

  // The user approved the login, and the CLI hasn't collected its token yet.
  const approved = { secretHash: 'hash', code: 'CODE', userId: 'me' }
  const expiresAt = new Date(Date.now() + 60_000)
  await db.insert(cliLoginTable).values({ ...approved, id: 'login', expiresAt })
  expect(await load('/cli')).toEqual({ signedIn: true })

  await db.delete(cliLoginTable)
  await db.insert(cliTokenTable).values({ tokenHash: 'mine', userId: 'me' })
  expect(await load('/cli')).toEqual({ signedIn: true })
})

it('waits until the signing key is on the GitHub account', async () => {
  const person = { name: 'Me', email: 'me@example.com' }
  const key = await generateSigningKey(person, 'secret')
  await db.insert(signingKeyTable).values({ userId: 'me', ...person, ...key })

  const github = vi.spyOn(globalThis, 'fetch')
  github.mockResolvedValueOnce(Response.json([{ key_id: '05073C62FA82762D' }]))
  expect(await load('/signing')).toMatchObject({ publicKey: key.publicKey, onGithub: false })

  const { readKey } = await import('openpgp')
  const id = (await readKey({ armoredKey: key.publicKey })).getKeyID().toHex().toUpperCase()
  github.mockResolvedValueOnce(Response.json([{ key_id: id }]))
  expect(await load('/signing')).toMatchObject({ onGithub: true })
})
