---
title: For maintainers
description: How to review, merge and rebase a stack of pull requests from a fork.
---

# For maintainers

You can review and merge a stack on GitHub without installing forkstack. **Start with the lowest open PR** in the forkstack comment, just above any merged PRs or the base branch.

## Why the order matters

Every PR targets the same base branch, usually `main`. Merging a higher PR brings in the changes from every open PR below it, even if those changes haven't been approved.

In the [parser example](/docs#why-a-stack-from-a-fork-looks-different), merging the documentation PR (#186) first would also merge the parser refactor and plugin code. The warning on #186 points you to the refactor (#184).

## Read the comment and the stack page

- **Review diff** shows only what this PR adds. Above the bottom PR, the button also shows the line counts for that change alone.
- **View stack** shows checks and reviews for every PR.
- **Rebase stack** lets you [start a rebase](#rebase) if you have permission.

Leave feedback on the PR that introduced the change. Fixes to a lower PR reach the branches above it on the next rebase.

## Merge from the bottom

1. Merge the lowest open PR using squash, merge commit or rebase.
2. Wait for forkstack to rebase the remaining branches onto the updated base branch.
3. Before merging the next PR, check its reviews and CI and confirm that GitHub's diff shows only that PR's changes.

Repeat until the stack has merged. Closing a PR in the middle or merging out of order stops automatic rebases. The author will need to repair the branches by hand.

## Rebase

If the base branch moves or the author updates a lower PR, you can start a rebase before the next merge. Sign in to forkstack with GitHub and choose **Rebase stack**.

You need write access to the upstream repository and **Allow edits by maintainers** enabled on every open PR. If either condition is missing, ask the author to rebase. Only the author can rebase a stack from an organization-owned fork.

forkstack uses your GitHub account to check access. It force-pushes the rebased branches to the fork using the author's account. Your repository's usual workflow approval rules apply.

### Signed commits

If the base branch requires signed commits, the author must [set up signing](/docs/contributing#signed-commits) or rebase locally with signing enabled.

If unsigned commits are allowed, forkstack asks for confirmation before removing verified signatures unless the author has opted in to unsigned rebases. Your confirmation applies only to that rebase.
