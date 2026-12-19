# Contributing to forkstack

To open stacked PRs in another project, see [Contributing with forkstack](https://forkstack.dev/docs/contributing).

## Before you start

Search existing issues and pull requests for related work. For a bug, include steps to reproduce it, what you expected and what happened. For a new feature, open an issue or discussion before you start implementing it.

## Local setup

Install the [Node.js](https://nodejs.org/) version in [`.node-version`](./.node-version) and [pnpm](https://pnpm.io/). Run `pnpm install` from the repository root to install dependencies and Git hooks.

If you use [Vite+](https://viteplus.dev/) globally, you can also use `vp install` and `vp run <script>`.

## Open a pull request

Keep each PR focused on one change. We usually squash and merge, so use a [Conventional Commit](https://www.conventionalcommits.org/en/v1.0.0/) for the title, such as `fix(cli): keep unpushed commits during sync`.

Add tests for new behavior, update the relevant docs and run the same checks as CI.

```sh
pnpm run check
pnpm run build
pnpm run test
```

## Follow up

If reviewers request changes, mark the PR as a draft, push updates to the same branch and mark it ready for review again.

If you haven't received a review after two weeks, mention `@liangmiQwQ` on the PR or email [github@liangmi.dev](mailto:github@liangmi.dev).
