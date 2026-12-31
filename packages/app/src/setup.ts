import type { CloudContext } from 'void'
import type { AuthUser } from 'void/auth'

import { getGithubToken } from './account.ts'
import { hasApprovedLogin } from './cli-login.ts'
import { listEnabledExtrasForks } from './extras-settings.ts'
import { isKeyOnGithub } from './github-gpg-keys.ts'
import { withGithubSignIn } from './github-sign-in.ts'
import { hasReviewedSkill, rememberStep } from './setup-progress.ts'
import { allowsUnsignedRebases, findSigningKey, isSigningConfigured } from './signing-key.ts'
import { hasCliToken } from './token-user.ts'

/** Which steps of onboarding the user has finished. */
export interface Setup {
  cli: boolean
  skill: boolean
  signing: boolean
  extras: boolean
}

/** Reads the finished steps, and shares them with the onboarding layout, which draws them on every page. */
export async function shareSetup(c: CloudContext, user: AuthUser, step: keyof Setup | 'done') {
  const [cli, signingKey, extras] = await Promise.all([
    isCliSignedIn(user.id),
    findSigningKey(user.id),
    hasEnabledExtras(user.id)
  ])
  const publicKey = signingKey?.publicKey ?? null
  const signing = publicKey
    ? isSigningConfigured() && (await keyOnGithub(c, user, publicKey))
    : await allowsUnsignedRebases(user.id)
  const setup = { cli, skill: hasReviewedSkill(c, user.id), signing, extras }
  const resumeSigning = !signing && (publicKey !== null || step === 'extras' || step === 'done')
  rememberStep(c, user.id, resumeSigning ? 'signing' : step, setup)
  c.set('shared', { ...c.get('shared'), setup })
  return { setup, publicKey }
}

// People often come back right after approving, before the CLI has collected its token.
async function isCliSignedIn(userId: string) {
  return (await hasCliToken(userId)) || hasApprovedLogin(userId)
}

// A key that isn't on GitHub stops every rebase, even when unsigned rebases are allowed.
async function keyOnGithub(c: CloudContext, user: AuthUser, publicKey: string) {
  if (!user.login) {
    return false
  }
  const token = await getGithubToken(c, user.id)
  return withGithubSignIn(isKeyOnGithub(token, user.login, publicKey))
}

async function hasEnabledExtras(userId: string) {
  return (await listEnabledExtrasForks(userId)).length > 0
}
