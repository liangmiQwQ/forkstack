import type { LayerPlan } from '@forkstack/core/restack-plan'

import { git } from './git.ts'

// Dropping a merge of the parent or the base branch must not drop edits recorded only in it, such as a conflict resolution.
// So the layer's own commits are replayed onto the commits it merged, which has to give back the branch's tree.
// Returns where the replay started and the replayed head, which the rest of the rebase moves like any linear layer. HEAD is left detached.
export async function flattenLayer(
  plan: LayerPlan,
  { merge, tip, main }: NonNullable<LayerPlan['flatten']>
): Promise<{ baseOid: string; flatHead: string }> {
  await git('checkout', '--quiet', '--detach', tip)
  if (main) {
    await mergeTips(plan.ref, merge, main)
  }
  const baseOid = await git('rev-parse', 'HEAD')

  if (plan.commits.length > 0) {
    // A commit can end up empty on the parent commit, and is still kept so the tree check decides.
    const picked = await git(
      'cherry-pick',
      '--keep-redundant-commits',
      ...plan.commits.map(commit => commit.oid)
    ).catch(() => null)
    if (picked === null) {
      throw new Error(await describeConflict(plan.ref, merge))
    }
  }

  if (
    (await git('rev-parse', 'HEAD^{tree}')) !== (await git('rev-parse', `${plan.headOid}^{tree}`))
  ) {
    throw new Error(
      `Merge ${merge.slice(0, 7)} in \`${plan.ref}\` holds edits of its own, which flattening would drop. Rebase it by hand.`
    )
  }
  return { baseOid, flatHead: await git('rev-parse', 'HEAD') }
}

// Merges the base branch commit the layer merged into the parent side checked out, so the replay sees both.
// `--ff` overrides a `merge.ff` config, so a parent side that `main` already has just moves to `main`.
async function mergeTips(ref: string, merge: string, main: string) {
  const merged = await git('merge', '--quiet', '--ff', '--no-edit', '--no-verify', main).catch(
    () => null
  )
  if (merged === null) {
    await git('merge', '--abort')
    throw new Error(
      `Merge ${merge.slice(0, 7)} in \`${ref}\` holds a conflict resolution, which flattening would drop. Rebase it by hand.`
    )
  }
}

// Reads where the cherry-pick stopped, then aborts it so no branch has moved.
async function describeConflict(ref: string, merge: string) {
  const commit = await git('rev-parse', '--short', 'CHERRY_PICK_HEAD')
  const files = await git('diff', '--name-only', '--diff-filter=U')
  await git('cherry-pick', '--abort')
  return `Without merge ${merge.slice(0, 7)}, commit ${commit} in \`${ref}\` conflicts in ${files.split('\n').join(', ')}. The merge holds a conflict resolution, so rebase it by hand.`
}
