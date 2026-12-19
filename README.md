# forkstack

[forkstack](https://forkstack.dev) lets you open **stacked pull requests from a GitHub fork**.

[GitHub's native stacked PRs](https://docs.github.com/en/pull-requests/get-started/about-stacked-prs#where-can-you-use-stacked-pull-requests) require all branches to be in the same repository. With forkstack, you build each branch on top of the previous one in your fork. `forkstack submit` pushes the branches, opens a PR for each one upstream and links them together.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/stack-dark.svg">
  <img alt="forkstack submit opens three linked PRs upstream, from the parser refactor (#184) to plugin support (#185) and documentation (#186)" src="./.github/assets/stack-light.svg">
</picture>

GitHub's diff for #186 includes the parser refactor and plugin support. Choose **Review diff** in the forkstack comment to see just the documentation changes. **View stack** shows the checks and reviews for all three PRs.

Merge from the bottom, starting with #184. After each merge, forkstack automatically rebases the remaining branches onto `main`. Maintainers can use any GitHub merge method without installing anything upstream.

## Getting started

- [How stacks from forks work](https://forkstack.dev/docs)
- [Sign in](https://forkstack.dev/login) and [submit your first stack](https://forkstack.dev/docs/contributing)
- [Review and merge a stack](https://forkstack.dev/docs/maintainers)

## Coding agents

The [stacked-prs skill](./skills/stacked-prs/SKILL.md) helps your agent split a change into PRs and apply review feedback to the right branch.

```sh
npx skills add liangmiQwQ/forkstack
```

## Sponsor

I maintain forkstack in my spare time as a student. If you find it useful, please consider [sponsoring me](https://github.com/sponsors/liangmiQwQ) to help cover hosting costs and keep forkstack free.

## License

[MIT](./LICENSE) License © [Liang Mi](https://github.com/liangmiQwQ) and contributors.
