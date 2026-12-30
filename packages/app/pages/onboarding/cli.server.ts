import { defineHandler, defineHead } from 'void'
import type { InferProps } from 'void'
import { requireAuth } from 'void/auth'

import { hasApprovedLogin } from '../../src/cli-login.ts'
import { hasCliToken } from '../../src/token-user.ts'

export type Props = InferProps<typeof loader>

export const loader = defineHandler(async c => {
  const user = requireAuth(c, { throwRedirect: '/login?next=/onboarding/cli' })
  const [hasToken, approved] = await Promise.all([hasCliToken(user.id), hasApprovedLogin(user.id)])
  // People often come back right after approving, before the CLI has collected its token.
  return { signedIn: hasToken || approved }
})

export const head = defineHead(() => ({ title: 'Install the CLI' }))
