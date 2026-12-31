import {
  cliLoginTable,
  cliTokenTable,
  extrasForkTable,
  rebaseSettingsTable,
  signingKeyTable
} from '@schema'
import { Hono } from 'hono'
import type { Handler } from 'hono'
import { afterEach, beforeEach, expect, it, vi } from 'vite-plus/test'

import { loader as login } from '../pages/login.server.ts'
import { loader as done } from '../pages/onboarding/done.server.ts'
import { loader as onboarding } from '../pages/onboarding/index.server.ts'
import { actions as skillActions } from '../pages/onboarding/skill.server.ts'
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
  '/done': done
})) {
  app.get(path, async c => c.json(await (loader as unknown as Handler)(c, () => Promise.resolve())))
}

app.get('/onboarding', onboarding as unknown as Handler)
app.post('/skill', skillActions.reviewed as unknown as Handler)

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

it('starts onboarding at the CLI step', async () => {
  const response = await app.request('/onboarding')
  expect(response.status).toBe(302)
  expect(response.headers.get('location')).toBe('/onboarding/cli')
})

it('sends new accounts to the CLI step, unless they signed in for a certain page', async () => {
  expect(await load('/login')).toMatchObject({ next: '/dashboard', newUserNext: '/onboarding/cli' })
  expect(await load('/login?next=/cli/authorize/1')).toMatchObject({
    newUserNext: '/cli/authorize/1'
  })
})

it('marks the CLI step as done from the approval on, for that user only', async () => {
  await db.insert(cliTokenTable).values({ tokenHash: 'other', userId: 'other' })
  expect(await load('/done')).toEqual({
    setup: { cli: false, skill: false, signing: false, extras: false }
  })

  // The user approved the login, and the CLI hasn't collected its token yet.
  const approved = { secretHash: 'hash', code: 'CODE', userId: 'me' }
  const expiresAt = new Date(Date.now() + 60_000)
  await db.insert(cliLoginTable).values({ ...approved, id: 'login', expiresAt })
  expect(await load('/done')).toMatchObject({ setup: { cli: true } })

  await db.delete(cliLoginTable)
  await db.insert(cliTokenTable).values({ tokenHash: 'mine', userId: 'me' })
  expect(await load('/done')).toMatchObject({ setup: { cli: true } })
})

it('continues straight to signing and remembers the skill step was reviewed', async () => {
  const next = await app.request('/skill', { method: 'POST' })
  expect(next.status).toBe(302)
  expect(next.headers.get('location')).toBe('/onboarding/signing')

  const cookie = next.headers.get('set-cookie')!.split(';')[0]
  const response = await app.request('/done', { headers: { cookie } })
  expect(await response.json()).toMatchObject({ setup: { skill: true } })
})

it('marks the signing step as done once unsigned rebases are allowed', async () => {
  await db.insert(rebaseSettingsTable).values({ userId: 'me', allowUnsignedRebases: true })
  expect(await load('/done')).toMatchObject({ setup: { signing: true } })
})

it('waits until the signing key is on the GitHub account, even if unsigned rebases are allowed', async () => {
  const person = { name: 'Me', email: 'me@example.com' }
  const key = await generateSigningKey(person, 'secret')
  await db.insert(rebaseSettingsTable).values({ userId: 'me', allowUnsignedRebases: true })
  await db.insert(signingKeyTable).values({ userId: 'me', ...person, ...key })

  const github = vi.spyOn(globalThis, 'fetch')
  github.mockResolvedValueOnce(Response.json([{ key_id: '05073C62FA82762D' }]))
  expect(await load('/done')).toMatchObject({ setup: { signing: false } })

  const { readKey } = await import('openpgp')
  const id = (await readKey({ armoredKey: key.publicKey })).getKeyID().toHex().toUpperCase()
  github.mockResolvedValueOnce(Response.json([{ key_id: id }]))
  expect(await load('/done')).toMatchObject({ setup: { signing: true } })
})

it('marks the fork step as done once a fork has an Extra turned on', async () => {
  await db.insert(extrasForkTable).values({ userId: 'me', fork: 'me/repo' })
  expect(await load('/done')).toMatchObject({ setup: { extras: false } })

  await db.update(extrasForkTable).set({ syncEnabledAt: new Date() })
  expect(await load('/done')).toMatchObject({ setup: { extras: true } })
})
