import { defineHandler, defineHead } from 'void'
import type { InferProps } from 'void'
import { requireAuth } from 'void/auth'

import { markSkillReviewed } from '../../src/agent-skill.ts'
import { shareSetup } from '../../src/setup.ts'

export type Props = InferProps<typeof loader>

export const loader = defineHandler(async c => {
  const user = requireAuth(c, { throwRedirect: '/login?next=/onboarding/skill' })
  const setup = await shareSetup(c, user)
  return { done: setup.skill }
})

export const actions = {
  reviewed: defineHandler(c => {
    requireAuth(c)
    markSkillReviewed(c)
    return c.redirect('/onboarding/signing')
  })
}

export const head = defineHead(() => ({ title: 'Add the agent skill' }))
