import { defineHandler, defineHead } from 'void'
import type { InferProps } from 'void'
import { requireAuth } from 'void/auth'

import { readForkExtras } from '../../src/fork-extras.ts'
import { shareSetup } from '../../src/setup.ts'

export type Props = InferProps<typeof loader>

export const loader = defineHandler(async c => {
  const user = requireAuth(c, { throwRedirect: '/login?next=/onboarding/extras' })
  const { setup } = await shareSetup(c, user, 'extras')
  if (!setup.signing) {
    return c.redirect('/onboarding/signing')
  }
  const forkExtras = await readForkExtras(c, user.id)
  return { done: setup.extras, ...forkExtras }
})

export const head = defineHead(() => ({ title: 'Keep your fork tidy' }))
