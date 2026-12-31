import type { CloudContext } from 'void'
import type { AuthUser } from 'void/auth'

import { getGithubToken } from './account.ts'
import { isCliSignedIn } from './cli-login.ts'
import { listEnabledExtrasForks } from './extras-settings.ts'
import { isKeyOnGithub } from './github-gpg-keys.ts'
import { needsGithubSignIn, withGithubSignIn } from './github-sign-in.ts'
import { hasReviewedSkill, rememberStep } from './setup-progress.ts'
import { allowsUnsignedRebases, findSigningKey, isSigningConfigured } from './signing-key.ts'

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
    ? isSigningConfigured() && (await keyOnGithub(c, user.id, publicKey))
    : await allowsUnsignedRebases(user.id)
  const setup = { cli, skill: hasReviewedSkill(c, user.id), signing: signing ?? false, extras }
  const resumeSigning = !signing && (publicKey !== null || step === 'extras' || step === 'done')
  rememberStep(c, user.id, resumeSigning ? 'signing' : step, setup)
  c.set('shared', { ...c.get('shared'), setup })
  return { setup, publicKey, keyCheckFailed: signing === null }
}

// A failed lookup leaves signing incomplete without blocking the other steps.
async function keyOnGithub(c: CloudContext, userId: string, publicKey: string) {
  const token = await getGithubToken(c, userId)
  try {
    return await withGithubSignIn(isKeyOnGithub(token, publicKey))
  } catch (error) {
    if (needsGithubSignIn(error)) {
      throw error
    }
    return null
  }
}

async function hasEnabledExtras(userId: string) {
  return (await listEnabledExtrasForks(userId)).length > 0
}
