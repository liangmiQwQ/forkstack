import { defineHandler, defineHead } from 'void'
import { requireAuth } from 'void/auth'

export const loader = defineHandler(c => {
  requireAuth(c, { throwRedirect: '/login?next=/onboarding/agent' })
})

export const head = defineHead(() => ({ title: 'Set up your coding agent' }))
