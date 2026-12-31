import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import type { CloudContext } from 'void'

import type { Setup } from './setup.ts'

const steps = ['cli', 'skill', 'signing', 'extras'] as const
const options = { path: '/', httpOnly: true, sameSite: 'Lax', maxAge: 365 * 24 * 60 * 60 } as const

// A bookmark for this browser. The loader still checks the actual settings on every visit.
export function resumeSetup(c: CloudContext, userId: string) {
  const saved = getCookie(c, `setup_step_${userId}`)
  const step = steps.find(key => key === saved)
  return step && (`/onboarding/${step}` as const)
}

export function rememberStep(
  c: CloudContext,
  userId: string,
  step: keyof Setup | 'done',
  setup: Setup
) {
  const cookie = `setup_step_${userId}`
  let index = step === 'done' ? steps.length : steps.indexOf(step)
  while (index < steps.length && setup[steps[index]]) {
    index++
  }
  if (index < steps.length) {
    setCookie(c, cookie, steps[index], options)
  } else {
    deleteCookie(c, cookie, { path: '/' })
  }
}

export function hasReviewedSkill(c: CloudContext, userId: string) {
  return getCookie(c, `agent_skill_reviewed_${userId}`) === '1'
}

export function markSkillReviewed(c: CloudContext, userId: string) {
  setCookie(c, `agent_skill_reviewed_${userId}`, '1', options)
}
