---
title: Contributing
description: Open a stack of PRs from your fork with the forkstack CLI.
---

# Contributing with forkstack

## Install

Sign in to the [GitHub CLI](https://cli.github.com) with `gh auth login`. Then choose one way to install forkstack.

### GitHub CLI extension

The extension works without Node.js. Use `gh forkstack` wherever this guide uses `forkstack`.

```sh
gh extension install liangmiQwQ/gh-forkstack
gh forkstack login
```

### npm

```sh
npm install -g forkstack
forkstack login
```

### Account and remotes

When the browser opens, sign in with the same GitHub account you use for `gh`. forkstack asks for permission to push rebased commits to public repositories, including changes to workflow files. You need admin access to your fork so forkstack can add a push webhook when you link a stack.

By default, `origin` points to your fork and `upstream` points to the original repository. If there's no `upstream` remote, forkstack looks up your fork's parent on GitHub. To use different remotes, pass `--fork <remote>` or `--upstream <remote>`.

## Build a stack

forkstack reads the branch order from Git history. For example, start a parser refactor on a branch off `main`.

```sh
git switch -c refactor-parser main
```

Commit the refactor, then create the plugin branch on top of it.

```sh
git switch -c parser-plugins
```

Commit the plugin changes on this branch. You can now preview and submit the stack from either branch.

### Preview the stack

Previews require forkstack **0.6.0 or later**. Earlier versions can push even with `--dry-run`.

```sh
forkstack submit --dry-run
```

Check the destination fork, base branch and merge order. The preview shows which PRs forkstack will open or reuse and whether the stack link will change. It can fetch the base branch, but it won't push or change any PRs.

Use `--draft` to open new PRs as drafts. Repeat `--exclude <branch>` for each temporary branch you want to skip. Keep these options when you submit.

## What submit changes

`forkstack submit` pushes the selected branches to your fork with `--force-with-lease`, opens any missing upstream PRs and links the stack. Add `--edit` to [write PR descriptions](#write-pr-descriptions) before pushing.

Run `submit` again to push updates or add a branch. Existing PR titles and descriptions stay unchanged. A new stack needs at least two branches, but you can submit a single branch on top of an existing stack.

## Write PR descriptions

By default, forkstack uses the subject of each branch's first unique commit as the PR title and leaves the description empty.

Run `forkstack submit --edit` to open your Git editor once for all new PRs. Keep each branch marker, put the title on the next line and write the description below it. forkstack fills in the upstream PR template if there's a single template or a default `pull_request_template.md`.

```text
<!-- forkstack: refactor-parser -->
refactor: split the parser into modules

Separate tokenization from parsing so plugins can extend either stage.
Existing inputs produce the same output.

<!-- forkstack: parser-plugins -->
feat: load parser plugins

Let callers register a tokenizer for a custom file format.
The built-in tokenizer still handles other files.
```

Save and close the editor to submit. To cancel, clear the file and save it or exit the editor with an error.

### Submit from a file

For scripts, save the same Markdown in `prs.md` with one section per new PR. You can [preview](#preview-the-stack) the file before pushing.

```sh
forkstack submit --dry-run --body-file prs.md
```

Remove `--dry-run` to submit. To read from standard input, use `--body-file -`. forkstack checks each section against the branch names before pushing.

## Keep it up to date

### After editing a lower branch

Run `forkstack rebase` to replay each branch on top of the updated branch below it. This also brings the lowest open branch up to date with the base branch. forkstack force-pushes changed branches to your fork.

If a conflict stops the rebase, resolve it, stage the files with `git add` and run `forkstack rebase --continue`. To restore the original branches, run `forkstack rebase --abort`.

### After a merge

When the bottom PR merges, forkstack automatically rebases the remaining branches on GitHub. You can also start a rebase from the [dashboard](/dashboard).

Run `forkstack sync` to update your local branches after a rebase on GitHub. It pulls from your fork, replays local commits, rebases the stack and pushes any changes. It deletes local branches for merged PRs unless they have unpushed commits.

If a conflict occurs while pulling, resolve it, stage the files and run `git rebase --continue`. Then run `forkstack sync` again.

### After the last merge

The stack moves to **History** on your [dashboard](/dashboard) and the PR comments lose their action buttons. Choose **View** to share the public stack page. Its URL works until you delete the stack from History. Deleting it leaves the PRs and comments on GitHub.

## Signed commits

Rebasing rewrites commits and removes their original signatures. To keep commits verified after a rebase on GitHub, generate a signing key in [Settings](/settings/signing) using an email verified on your GitHub account. Add the public key to GitHub as a [GPG key](https://github.com/settings/gpg/new).

forkstack signs future rebases with that key, including automatic rebases and those a maintainer starts. Each commit keeps its original author and lists you as the committer. forkstack stores the private key encrypted. To remove the key, delete it in Settings and on GitHub.

Without a key, automatic rebases pause when a stack contains verified commits. You or a maintainer with edit access can confirm one unsigned rebase. To allow unsigned rebases across all your stacks, enable **Allow unsigned rebases** in [Settings](/settings/signing).

If the base branch requires signed commits, set up a key or run `forkstack rebase` locally with Git signing enabled.

## Commands

| Command                                          | What it does                                                                    |
| ------------------------------------------------ | ------------------------------------------------------------------------------- |
| `forkstack login`                                | [Authorize the CLI](#install) in your browser                                   |
| `forkstack submit`                               | [Push the stack](#what-submit-changes) and open any missing PRs                 |
| `forkstack view`                                 | Show PRs in merge order with checks, reviews and diff links                     |
| `forkstack checkout <pr-url \| pr-number \| id>` | Fetch the open branches and check out the top one                               |
| `forkstack rebase [--continue \| --abort]`       | [Rebase locally](#after-editing-a-lower-branch) and force-push changed branches |
| `forkstack sync`                                 | [Sync with your fork](#after-a-merge) and clean up merged local branches        |
| `forkstack up`, `down`                           | Move one branch up or down                                                      |
| `forkstack top`, `bottom`, `trunk`               | Check out the top, bottom or base branch                                        |
| `forkstack switch`                               | Choose a branch from an interactive list                                        |
| `forkstack unstack`                              | Unlink the stack and leave its PRs open                                         |

`checkout` creates or fast-forwards a local branch for each open PR. It leaves branches with unpushed commits alone.

## Recommended agent skills

The [stacked-prs skill](https://github.com/liangmiQwQ/forkstack/blob/main/skills/stacked-prs/SKILL.md) helps a coding agent split a change into PRs, write descriptions and apply feedback to the right branch.

```sh
npx skills add liangmiQwQ/forkstack
```
