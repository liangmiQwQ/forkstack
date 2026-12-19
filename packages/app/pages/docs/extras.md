---
title: Extra Tools
description: Optional tools for keeping your fork up to date after PRs merge.
---

# Extra Tools

Extras are optional tools you can use without a stack. You can enable each tool for your fork in [Settings → Extras](/settings/extras).

forkstack checks for merged PRs once per hour, then runs the tools you enabled.

## Delete the merged PR's branch

Removes the PR's branch from your fork after it merges upstream. Branches with new commits, protected branches, and branches used by another open PR are kept.

## Sync the default branch with upstream

Fast-forwards your fork's default branch after a PR from your fork merges upstream. It never force-pushes, so a branch that has diverged is left untouched.
