---
title: Getting started
description: How to submit, review and merge stacked pull requests from a GitHub fork.
---

# Getting started

A stack is a series of pull requests where each PR builds on the one below it. For example, you might refactor a parser, add plugin support, then document the new API. Reviewers can merge the refactor while you're still discussing the API.

## Why a stack from a fork looks different

[GitHub's native stacks](https://docs.github.com/en/pull-requests/get-started/about-stacked-prs) require all branches to live in the same repository. When your branches live in a fork, each upstream PR targets the same base branch, usually `main`. GitHub compares each branch with `main`, so its diff includes the changes below it.

| PR            | GitHub's diff              | Review diff |
| ------------- | -------------------------- | ----------- |
| #186 (top)    | Refactor, plugins and docs | Docs        |
| #185          | Refactor and plugins       | Plugins     |
| #184 (bottom) | Refactor                   | Refactor    |

## For reviewers and maintainers

Open **Review diff** in the forkstack comment to see just that PR's changes. You can review and merge on GitHub without installing anything.

[Merge from the bottom](/docs/maintainers#merge-from-the-bottom), starting with #184. Wait for forkstack to rebase the remaining branches before merging #185.

## For contributors

[Build a stack in your fork](/docs/contributing) by creating each branch on top of the previous one. Run `forkstack submit` to push the branches, open the upstream PRs and link them.

If you can push branches directly to the upstream repository, you can use GitHub's own stacked PRs with `gh stack`.
