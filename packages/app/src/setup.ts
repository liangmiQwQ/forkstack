import type { CloudContext } from 'void'
import type { AuthUser } from 'void/auth'

import { getGithubToken } from './account.ts'
import { hasReviewedSkill } from './agent-skill.ts'
import { hasApprovedLogin } from './cli-login.ts'
import { listEnabledExtrasForks } from './extras-settings.ts'
import { isKeyOnGithub } from './github-gpg-keys.ts'
import { withGithubSignIn } from './github-sign-in.ts'
import { allowsUnsignedRebases, findSigningKey } from './signing-key.ts'
import { hasCliToken } from './token-user.ts'

/** Which steps of onboarding the user has finished. */
export interface Setup {
  cli: boolean
  skill: boolean
  signing: boolean
  extras: boolean
}

/** Reads the finished steps, and shares them with the onboarding layout, which draws them on every page. */
export async function shareSetup(c: CloudContext, user: AuthUser): Promise<Setup> {
  const [cli, signing, extras] = await Promise.all([
    isCliSignedIn(user.id),
    isSigningChosen(c, user),
    hasEnabledExtras(user.id)
  ])
  const setup = { cli, skill: hasReviewedSkill(c), signing, extras }
  c.set('shared', { ...c.get('shared'), setup })
  return setup
}

// People often come back right after approving, before the CLI has collected its token.
async function isCliSignedIn(userId: string) {
  return (await hasCliToken(userId)) || hasApprovedLogin(userId)
}

// A key that isn't on GitHub stops every rebase, even when unsigned rebases are allowed.
async function isSigningChosen(c: CloudContext, user: AuthUser) {
  const signingKey = await findSigningKey(user.id)
  if (!signingKey) {
    return allowsUnsignedRebases(user.id)
  }
  if (!user.login) {
    return false
  }
  const token = await getGithubToken(c, user.id)
  return withGithubSignIn(isKeyOnGithub(token, user.login, signingKey.publicKey))
}

async function hasEnabledExtras(userId: string) {
  return (await listEnabledExtrasForks(userId)).length > 0
}
