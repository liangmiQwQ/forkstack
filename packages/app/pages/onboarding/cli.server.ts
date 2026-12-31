import { defineHandler, defineHead } from 'void'
import type { InferProps } from 'void'
import { requireAuth } from 'void/auth'

import { shareSetup } from '../../src/setup.ts'

export type Props = InferProps<typeof loader>

export const loader = defineHandler(async c => {
  const user = requireAuth(c, { throwRedirect: '/login?next=/onboarding/cli' })
  const { setup } = await shareSetup(c, user, 'cli')
  return { done: setup.cli }
})

export const head = defineHead(() => ({ title: 'Install the CLI' }))
