import * as v from 'valibot'
import { defineHandler, defineHead } from 'void'
import type { InferProps } from 'void'
import { requireAuth } from 'void/auth'

import { createSigningKeyAction, readCommitEmails } from '../../../src/signing-key-action.ts'
import {
  allowsUnsignedRebases,
  deleteSigningKey,
  findSigningKey,
  isSigningConfigured,
  setAllowUnsignedRebases
} from '../../../src/signing-key.ts'

export type Props = InferProps<typeof loader>

export const loader = defineHandler(async c => {
  const user = requireAuth(c, { throwRedirect: '/login' })
  const [signingKey, allowUnsignedRebases] = await Promise.all([
    findSigningKey(user.id),
    allowsUnsignedRebases(user.id)
  ])
  const configured = isSigningConfigured()
  return {
    signingKey: signingKey ?? null,
    allowUnsignedRebases,
    configured,
    // Only needed to pick the email of a new key.
    emails: signingKey || !configured ? [] : await readCommitEmails(c, user.id)
  }
})

export const actions = {
  unsigned: defineHandler.withValidator({
    body: v.object({ allowUnsignedRebases: v.boolean() })
  })(async (c, { body }) => {
    await setAllowUnsignedRebases(requireAuth(c).id, body.allowUnsignedRebases)
  }),

  create: createSigningKeyAction,

  remove: defineHandler(async c => {
    const user = requireAuth(c)
    await deleteSigningKey(user.id)
  })
}

export const head = defineHead(() => ({ title: 'Signing key' }))
