import { defineHandler } from 'void'
import { requireAuth } from 'void/auth'

import { resumeSetup } from '../../src/setup-progress.ts'

export const loader = defineHandler(c => {
  const user = requireAuth(c, { throwRedirect: '/login?next=/onboarding' })
  return c.redirect(resumeSetup(c, user.id) ?? '/onboarding/cli')
})
