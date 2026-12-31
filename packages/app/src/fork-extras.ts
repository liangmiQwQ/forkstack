import { HTTPException } from 'hono/http-exception'
import type { CloudContext } from 'void'

import { getGithubToken } from './account.ts'
import { fetchViewerForks } from './extras-github.ts'
import { listExtrasForks } from './extras-settings.ts'
import type { ExtrasFork } from './extras-settings.ts'
import { withGithubSignIn } from './github-sign-in.ts'
import { canWrite } from './github.ts'

/** What the `ForkExtras` component shows: the forks already added, and the ones the user can add. */
export async function readForkExtras(c: CloudContext, userId: string) {
  const token = await getGithubToken(c, userId)
  const [forks, viewerForks] = await Promise.all([
    listExtrasForks(userId),
    withGithubSignIn(fetchViewerForks(token)).catch(error => {
      if (error instanceof HTTPException && error.status === 401) {
        throw error
      }
      // Saved settings still work if GitHub cannot offer the picker. A fork can always be added by name.
      return []
    })
  ])
  return {
    forks: forks.map(publicFork),
    availableForks: viewerForks
      .filter(fork => canWrite(fork.viewerPermission))
      .map(fork => fork.nameWithOwner)
  }
}

export function publicFork(fork: ExtrasFork) {
  return {
    fork: fork.fork,
    deleteMergedBranch: fork.deleteEnabledAt !== null,
    syncDefaultBranch: fork.syncEnabledAt !== null
  }
}
