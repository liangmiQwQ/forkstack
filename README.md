# forkstack 🥞

[GitHub's native stacked PRs](https://docs.github.com/en/pull-requests/get-started/about-stacked-prs#where-can-you-use-stacked-pull-requests) require all branches to be in the same repository.

But what about contributors working from forks? That is how forkstack was born: **To bring stacked PRs from forks to upstream repositories**.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/pr-comment-dark.png">
  <img alt="A forkstack comment on GitHub showing a stack of pull requests and review controls." src="./.github/assets/pr-comment-light.png">
</picture>

## Getting started

Try the [interactive tutorial](https://forkstack.dev/tutorial) with a sample stack. No sign-in required.

Visit [forkstack.dev](https://forkstack.dev) to get started. If you're new to stacked PRs, the [overview](https://forkstack.dev/docs) explains how they work across forks.

- **[For contributors](https://forkstack.dev/docs/contributing)** — Set up forkstack, submit your first stack and update it as you get feedback.
- **[For maintainers](https://forkstack.dev/docs/maintainers)** — Learn how to review a stack, when to merge each PR and who can rebase it.

You can also install forkstack CLI to make the workflow easier:

```sh
# gh forkstack
gh extension install liangmiQwQ/gh-forkstack

# or as npm package
npm install -g forkstack
```

## How it works

Say you're adding plugins to a parser. You refactor the parser on one branch, build plugin support on top of it, then branch again to write the docs. forkstack opens one PR per branch, all targeting the same upstream branch.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/stack-dark.svg">
  <img alt="Three branches in your fork become upstream PRs for a parser refactor (#184), plugin support (#185) and plugin docs (#186)." src="./.github/assets/stack-light.svg">
</picture>

A comment on each PR shows the merge order and links to a diff of just that PR's changes. That way, someone reviewing the docs can skip the entire parser refactor.

Once the refactor merges, forkstack automatically rebases the other two branches on GitHub. Maintainers don't need to install anything.

## Coding agents

The [stacked-prs skill](./skills/stacked-prs/SKILL.md) helps your agent split a change into PRs, write each description and apply review feedback to the right branch.

```sh
npx skills add liangmiQwQ/forkstack
```

## Support forkstack

I maintain forkstack alongside my studies. If you find it useful, [sponsoring me](https://github.com/sponsors/liangmiQwQ) helps cover hosting costs and the time I spend on the project.

Want to contribute code? See the [contributing guide](./CONTRIBUTING.md).

## License

[MIT](./LICENSE) License © [Liang](https://github.com/liangmiQwQ) and contributors.
