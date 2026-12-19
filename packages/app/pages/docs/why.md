---
title: Why forkstack
description: How forkstack lets you split a change into smaller PRs when your branches live in a fork.
---

# Why forkstack

## Large PRs are hard to review

Suppose you're adding plugins to a parser. The first step is to separate tokenization from parsing. Reviewers agree on the refactor but want to discuss the plugin API.

With both changes in one PR, the refactor has to wait. With a stack, reviewers can merge the refactor on its own and still see how the next PR uses it.

## GitHub's stacks stop at the fork

[GitHub's native stacked PRs](https://docs.github.com/en/pull-requests/get-started/about-stacked-prs) let the plugin PR target the refactor branch when both branches live upstream.

If both branches live in your fork, the upstream PRs target `main`. GitHub shows the refactor again in the plugin diff, and merging the plugin PR first would bring in both changes.

## What forkstack adds

`forkstack submit` opens the PRs together. A comment on each PR shows the order and links to a diff against the branch below it. Reviewers can read just the plugin code while the refactor is still open.

When the refactor merges, forkstack automatically rebases the plugin branch onto the updated `main`. This works even if the maintainer squashes the refactor into a single commit.

## Why not just let your agent restack everything?

A coding agent can rebase your local branches. forkstack watches for merges on GitHub and updates your fork even when your machine is offline. Run `forkstack sync` to bring those changes back to your local branches.

The PR comment also tells agents which commits to review and which branch to update. The [stacked-prs skill](/docs/contributing#recommended-agent-skills) helps an agent build and submit the stack.

## Nothing to install upstream

Only the [contributor](/docs/contributing) sets up forkstack. [Maintainers](/docs/maintainers) review and merge on GitHub without granting forkstack write access to the upstream repository.
