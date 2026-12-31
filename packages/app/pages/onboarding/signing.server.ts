import { defineHandler, defineHead } from 'void'
import type { InferProps } from 'void'
import { requireAuth } from 'void/auth'

import { shareSetup } from '../../src/setup.ts'
import { createSigningKeyAction, readCommitEmails } from '../../src/signing-key-action.ts'
import {
  findSigningKey,
  isSigningConfigured,
  setAllowUnsignedRebases
} from '../../src/signing-key.ts'

export type Props = InferProps<typeof loader>

export const loader = defineHandler(async c => {
  const user = requireAuth(c, { throwRedirect: '/login?next=/onboarding/signing' })
  const [setup, signingKey] = await Promise.all([shareSetup(c, user), findSigningKey(user.id)])
  const configured = isSigningConfigured()
  return {
    done: setup.signing,
    configured,
    publicKey: signingKey?.publicKey ?? null,
    // Only needed to pick the email of a new key.
    emails: signingKey || !configured ? [] : await readCommitEmails(c, user.id)
  }
})

export const actions = {
  create: createSigningKeyAction,

  allowUnsigned: defineHandler(async c => {
    await setAllowUnsignedRebases(requireAuth(c).id, true)
  })
}

export const head = defineHead(() => ({ title: 'Sign rebased commits' }))
