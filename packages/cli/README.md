# forkstack

Open and manage [stacked pull requests](https://forkstack.dev/docs) from a GitHub fork.

## Install and sign in

Sign in to the [GitHub CLI](https://cli.github.com) with `gh auth login`. Then install forkstack from npm and authorize it with the same GitHub account.

```sh
npm install -g forkstack
forkstack login
```

You can also install forkstack as a GitHub CLI extension without Node.js. Use `gh forkstack` in place of `forkstack` in the commands below.

```sh
gh extension install liangmiQwQ/gh-forkstack
gh forkstack login
```

Over SSH, open the link printed by the login command on any device. In CI, set `FORKSTACK_TOKEN` to your forkstack token.

## Submit a stack

Create each branch on top of the previous one. From any branch in the stack, run `forkstack submit` to push the branches to your fork, open PRs upstream and link them.

forkstack uses `origin` for your fork and `upstream` for its parent. If there's no `upstream` remote, it looks up the parent on GitHub. Use `--fork <remote>` or `--upstream <remote>` to override these defaults.

See the contributor guide to [preview a submission](https://forkstack.dev/docs/contributing#preview-the-stack) or [write PR descriptions](https://forkstack.dev/docs/contributing#write-pr-descriptions).

## Commands

| Command                                          | What it does                                                                            |
| ------------------------------------------------ | --------------------------------------------------------------------------------------- |
| `forkstack login`                                | Authorize the CLI in your browser                                                       |
| `forkstack submit`                               | Push the stack and open any missing PRs                                                 |
| `forkstack view`                                 | Show PRs in merge order with checks, reviews and diff links                             |
| `forkstack checkout <pr-url \| pr-number \| id>` | Fetch the open branches and check out the top one                                       |
| `forkstack rebase [--continue \| --abort]`       | Rebase the stack locally and force-push changed branches                                |
| `forkstack sync`                                 | Pull from your fork, replay and push local changes, then clean up merged local branches |
| `forkstack unstack`                              | Unlink the stack and leave its PRs open                                                 |
| `forkstack up`, `down`, `top`, `bottom`, `trunk` | Move between branches                                                                   |
| `forkstack switch`                               | Choose a branch from an interactive list                                                |
