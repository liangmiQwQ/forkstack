import type { PullRequest } from '@forkstack/core/discovery'

import { archiveStack } from './stack.ts'

// Archiving keeps the stack ID and every PR so shared links still work after the last merge.
export async function archiveIfMerged(stackId: string, prs: PullRequest[]): Promise<void> {
  if (prs.length > 0 && prs.every(pr => pr.state === 'MERGED')) {
    await archiveStack(stackId)
  }
}
