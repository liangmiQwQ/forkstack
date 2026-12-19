---
title: Extra Tools
description: Optional tools for keeping your fork up to date after PRs merge.
---

# Extra Tools

Extras are optional tools you can use without a stack. You can enable each tool for your fork in [Settings → Extras](/settings/extras).

forkstack checks for merged PRs once per hour, then runs the tools you enabled.

## Delete the merged PR's branch

Removes the PR's branch from your fork after it merges. It only acts on PRs merged after you enable it, and closing a PR without merging does nothing.

The branch won't be deleted if:

- It has new commits since the PR merged.
- It is your fork's default branch.
- It is protected by a branch protection rule or a ruleset.
- Another open PR uses it as its head or base branch.

Each merged PR is handled once, so a branch that was kept won't be deleted later.

## Sync the default branch with upstream

Fast-forwards your fork's default branch to match upstream after a PR from your fork merges there. Like branch deletion, it only acts on PRs merged after you enable it.

It never force-pushes or resets your branch. If your default branch has commits that upstream doesn't have, it is left untouched.
