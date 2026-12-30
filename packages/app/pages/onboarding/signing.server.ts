import { defineHandler, defineHead } from 'void'
import type { CloudContext, InferProps } from 'void'
import { requireAuth } from 'void/auth'
import type { AuthUser } from 'void/auth'

import { getGithubToken } from '../../src/account.ts'
import { isKeyOnGithub } from '../../src/github-gpg-keys.ts'
import { withGithubSignIn } from '../../src/github-sign-in.ts'
import { createSigningKeyAction, readCommitEmails } from '../../src/signing-key-action.ts'
import { findSigningKey, isSigningConfigured } from '../../src/signing-key.ts'

export type Props = InferProps<typeof loader>

export const loader = defineHandler(async c => {
  const user = requireAuth(c, { throwRedirect: '/login?next=/onboarding/signing' })
  const configured = isSigningConfigured()
  const signingKey = await findSigningKey(user.id)
  if (!signingKey) {
    const emails = configured ? await readCommitEmails(c, user.id) : []
    return { configured, publicKey: null, onGithub: false, emails }
  }

  const { publicKey } = signingKey
  return { configured, publicKey, onGithub: await isOnGithub(c, user, publicKey), emails: [] }
})

export const actions = { create: createSigningKeyAction }

export const head = defineHead(() => ({ title: 'Keep commits signed' }))

async function isOnGithub(c: CloudContext, user: AuthUser, publicKey: string) {
  if (!user.login) {
    return false
  }
  const token = await getGithubToken(c, user.id)
  return withGithubSignIn(isKeyOnGithub(token, user.login, publicKey))
}
