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

import { loader as home } from '../pages/index.server.ts'
import { loader as login } from '../pages/login.server.ts'
import { loader as cli } from '../pages/onboarding/cli.server.ts'
import { loader as done } from '../pages/onboarding/done.server.ts'
import { loader as extras } from '../pages/onboarding/extras.server.ts'
import { loader as onboarding } from '../pages/onboarding/index.server.ts'
import { loader as signing } from '../pages/onboarding/signing.server.ts'
import { actions as skillActions, loader as skill } from '../pages/onboarding/skill.server.ts'
import { generateSigningKey } from '../src/signing.ts'
import { db, sqlite } from './database.ts'

const USER = { id: 'me', name: 'Me', login: '' }
let signedIn = false

vi.mock('void/db', () => import('./database.ts'))
vi.mock('void/env', () => ({ env: { SIGNING_KEY_SECRET: 'secret' } }))
vi.mock('void/auth', () => ({ getUser: () => (signedIn ? USER : null), requireAuth: () => USER }))
vi.mock('../src/account.ts', () => ({ getGithubToken: () => Promise.resolve('token') }))

const app = new Hono()
for (const [path, loader] of Object.entries({
  '/login': login,
  '/cli': cli,
  '/done': done,
  '/extras': extras,
  '/signing': signing,
  '/skill': skill
})) {
  app.get(path, async c => {
    const result = await (loader as unknown as Handler)(c, () => Promise.resolve())
    return result instanceof Response ? result : c.json(result)
  })
}

app.get('/', home as unknown as Handler)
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
  signedIn = false
  sqlite.exec('delete from user')
  vi.restoreAllMocks()
})

it('starts onboarding at the CLI step', async () => {
  const response = await app.request('/onboarding')
  expect(response.status).toBe(302)
  expect(response.headers.get('location')).toBe('/onboarding/cli')
})

it('sends new accounts to the CLI step, unless they signed in for a certain page', async () => {
  expect(await load('/login')).toMatchObject({ next: '/', newUserNext: '/onboarding/cli' })
  expect(await load('/login?next=/cli/authorize/1')).toMatchObject({
    newUserNext: '/cli/authorize/1'
  })
})

it('marks the CLI step as done from the approval on, for that user only', async () => {
  await db.insert(cliTokenTable).values({ tokenHash: 'other', userId: 'other' })
  expect(await load('/cli')).toEqual({ done: false })

  // The user approved the login, and the CLI hasn't collected its token yet.
  const approved = { secretHash: 'hash', code: 'CODE', userId: 'me' }
  const expiresAt = new Date(Date.now() + 60_000)
  await db.insert(cliLoginTable).values({ ...approved, id: 'login', expiresAt })
  expect(await load('/cli')).toEqual({ done: true })

  await db.delete(cliLoginTable)
  await db.insert(cliTokenTable).values({ tokenHash: 'mine', userId: 'me' })
  expect(await load('/cli')).toEqual({ done: true })
})

it('continues straight to signing and remembers the skill step was reviewed', async () => {
  const next = await app.request('/skill', { method: 'POST' })
  expect(next.status).toBe(302)
  expect(next.headers.get('location')).toBe('/onboarding/signing')

  const cookie = next.headers.get('set-cookie')!.split(';')[0]
  const response = await app.request('/skill', { headers: { cookie } })
  expect(await response.json()).toEqual({ done: true })
})

it('requires a signing choice before Extras and completion, even on direct visits', async () => {
  for (const path of ['/extras', '/done']) {
    const response = await app.request(path)
    expect(response.status).toBe(302)
    expect(response.headers.get('location')).toBe('/onboarding/signing')
    expect(response.headers.get('set-cookie')).toContain('setup_step_me=signing')
  }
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

  let keys = Response.json([{ key_id: '05073C62FA82762D' }])
  vi.spyOn(globalThis, 'fetch').mockImplementation(url => {
    const path = new URL(url instanceof Request ? url.url : url).pathname
    if (path === '/user') {
      return Promise.resolve(Response.json({ login: 'current' }))
    }
    expect(path).toBe('/users/current/gpg_keys')
    return Promise.resolve(keys.clone())
  })
  const pending = await app.request('/done')
  expect(pending.headers.get('location')).toBe('/onboarding/signing')
  expect(pending.headers.get('set-cookie')).toContain('setup_step_me=signing')

  keys = Response.json([])
  expect((await app.request('/extras')).headers.get('location')).toBe('/onboarding/signing')
  expect(await load('/signing')).toMatchObject({ done: false, publicKey: key.publicKey })

  keys = Response.json({ message: 'Unavailable' }, { status: 503 })
  expect(await load('/cli')).toEqual({ done: false })
  expect(await load('/signing')).toMatchObject({ done: false, keyCheckFailed: true })
  keys = Response.json({ message: 'Bad credentials' }, { status: 401 })
  expect((await app.request('/cli')).status).toBe(401)

  const { readKey } = await import('openpgp')
  const id = (await readKey({ armoredKey: key.publicKey })).getKeyID().toHex().toUpperCase()
  keys = Response.json([{ key_id: id }])
  expect(await load('/done')).toMatchObject({ setup: { signing: true } })
})

it('marks the fork step as done once a fork has an Extra turned on', async () => {
  await db.insert(rebaseSettingsTable).values({ userId: 'me', allowUnsignedRebases: true })
  await db.insert(extrasForkTable).values({ userId: 'me', fork: 'me/repo' })
  expect(await load('/done')).toMatchObject({ setup: { extras: false } })

  await db.update(extrasForkTable).set({ syncEnabledAt: new Date() })
  expect(await load('/done')).toMatchObject({ setup: { extras: true } })
})

it('resumes an interrupted guide for the same account and clears it on finish', async () => {
  signedIn = true
  const response = await app.request('/skill')
  const cookie = response.headers.get('set-cookie')!.split(';')[0]
  for (const path of ['/', '/onboarding']) {
    const next = await app.request(path, { headers: { cookie } })
    expect(next.headers.get('location')).toBe('/onboarding/skill')
  }
  const other = await app.request('/', { headers: { cookie: 'setup_step_other=signing' } })
  expect(other.headers.get('location')).toBe('/dashboard')
  await db.insert(rebaseSettingsTable).values({ userId: 'me', allowUnsignedRebases: true })
  const done = await app.request('/done', { headers: { cookie } })
  expect(done.headers.get('set-cookie')).toContain('Max-Age=0')
})

it('keeps a sign-in destination even when setup is unfinished', async () => {
  signedIn = true
  const response = await app.request('/login?next=/cli/authorize/1', {
    headers: { cookie: 'setup_step_me=skill' }
  })
  expect(response.headers.get('location')).toBe('/cli/authorize/1')
})
