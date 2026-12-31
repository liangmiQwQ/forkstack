import { defineHandler, defineHead } from 'void'
import type { InferProps } from 'void'
import { requireAuth } from 'void/auth'

import { markSkillReviewed } from '../../src/setup-progress.ts'
import { shareSetup } from '../../src/setup.ts'

export type Props = InferProps<typeof loader>

export const loader = defineHandler(async c => {
  const user = requireAuth(c, { throwRedirect: '/login?next=/onboarding/skill' })
  const { setup } = await shareSetup(c, user, 'skill')
  return { done: setup.skill }
})

export const actions = {
  reviewed: defineHandler(c => {
    markSkillReviewed(c, requireAuth(c).id)
    return c.redirect('/onboarding/signing')
  })
}

export const head = defineHead(() => ({ title: 'Add the agent skill' }))
