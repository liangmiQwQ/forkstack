import { getCookie, setCookie } from 'hono/cookie'
import type { CloudContext } from 'void'

const COOKIE = 'agent_skill_reviewed'
const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60

// The browser can remember progress through the guide, but can't detect local skills.
export function hasReviewedSkill(c: CloudContext): boolean {
  return getCookie(c, COOKIE) !== undefined
}

export function markSkillReviewed(c: CloudContext) {
  setCookie(c, COOKIE, '1', {
    path: '/',
    maxAge: ONE_YEAR_SECONDS,
    httpOnly: true,
    sameSite: 'Lax'
  })
}
