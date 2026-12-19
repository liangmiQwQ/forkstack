---
title: Extra Tools
description: Clean up merged PR branches and fast-forward your fork's default branch after upstream merges.
---

# Extra Tools

In [Settings → Extras](/settings/extras), add a fork you can push to and choose what happens after your PRs merge. Both options are off by default. You can enable either or both for each fork.

forkstack checks hourly for newly merged PRs you've opened, including standalone PRs. Each option applies only to PRs merged after you enable it.

## Delete the merged PR's branch

With **Delete merged branches** enabled, forkstack deletes the source branch from your fork only when all three conditions hold.

- The branch tip hasn't changed since the merge.
- The branch is unprotected and isn't the fork's default branch.
- No open PR uses the branch as its head or base.

You can still rebase the rest of the stack after the branch is gone. `forkstack sync` keeps local branches with unpushed commits.

## Sync the default branch with upstream

After one of your PRs merges upstream, **Sync with upstream** fast-forwards your fork's default branch to match the upstream default branch. The branches can have different names.

If your branch has commits missing from upstream or changes during the update, forkstack leaves it alone. It never resets or force-pushes your default branch.
