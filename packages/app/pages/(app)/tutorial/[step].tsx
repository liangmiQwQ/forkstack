import { Link } from '@void/react'
import type { ReactNode } from 'react'

import { ExtrasExample } from '../../../src/components/extras-example.tsx'
import { SetupCommands } from '../../../src/components/setup-commands.tsx'
import { SigningExample } from '../../../src/components/signing-example.tsx'
import { MergeExample, ReviewExample } from '../../../src/components/stack-example.tsx'
import { SubmitExample } from '../../../src/components/submit-example.tsx'
import { TUTORIAL_STEPS } from '../../../src/tutorial.ts'
import type { TutorialSlug } from '../../../src/tutorial.ts'
import type { Props } from './[step].server.ts'

const STEP_CONTENT: Record<TutorialSlug, () => ReactNode> = {
  submit: SubmitStep,
  review: ReviewStep,
  merge: MergeStep,
  signing: SigningStep,
  extras: ExtrasStep,
  start: StartStep
}

export default function TutorialStepPage({ index }: Props) {
  const step = TUTORIAL_STEPS[index]
  const Content = STEP_CONTENT[step.slug]

  return (
    <article className='flex flex-col gap-5'>
      <h2 className='text-xl font-semibold'>{step.title}</h2>
      <Content />
      <StepLinks index={index} />
    </article>
  )
}

function StepLinks({ index }: { index: number }) {
  const previous = index > 0 ? TUTORIAL_STEPS[index - 1] : null
  const next = TUTORIAL_STEPS.at(index + 1)

  return (
    <footer className='flex items-center justify-between gap-3 pt-3'>
      <span className='text-sm text-neutral-500'>
        {index + 1} of {TUTORIAL_STEPS.length}
      </span>
      <div className='flex gap-2'>
        {previous && (
          <Link href={`/tutorial/${previous.slug}`} className='btn-ghost'>
            <span className='i-lucide-arrow-left' />
            Back
          </Link>
        )}
        {next && (
          <Link href={`/tutorial/${next.slug}`} className='btn-solid' prefetch>
            {next.title}
            <span className='i-lucide-arrow-right' />
          </Link>
        )}
      </div>
    </footer>
  )
}

function Text({ children }: { children: ReactNode }) {
  return (
    <p className='leading-relaxed text-pretty text-neutral-600 dark:text-neutral-400'>{children}</p>
  )
}

const TEXT_LINK = 'text-neutral-900 underline underline-offset-4 dark:text-neutral-100'

function SubmitStep() {
  return (
    <>
      <Text>
        Split a large change into small steps, and give each step a branch on top of the last one.
        Then one command opens a PR for every branch. Try it with a sample stack.
      </Text>
      <SubmitExample />
    </>
  )
}

function ReviewStep() {
  return (
    <>
      <Text>
        A PR from a fork can only target a branch upstream, so GitHub’s diff also shows every PR
        below it. forkstack comments on each PR with a link to that PR’s own changes. Switch between
        the two diffs of the top PR.
      </Text>
      <ReviewExample />
    </>
  )
}

function MergeStep() {
  return (
    <>
      <Text>
        Maintainers merge the bottom PR first, with any merge method. forkstack then rebases the
        rest, so the next PR is ready to merge. Your computer can be off.
      </Text>
      <MergeExample />
      <Text>
        Run <code className='font-mono text-[0.9em]'>gh forkstack sync</code> afterwards to update
        your local branches.
      </Text>
    </>
  )
}

function SigningStep() {
  return (
    <>
      <Text>
        A rebase writes new commits, and your signature doesn’t carry over to them. Whether that
        matters depends on how you and the upstream repository work.
      </Text>
      <SigningExample />
      <Text>
        <Link href='/settings/signing' className={TEXT_LINK}>
          Generate a key in Settings
        </Link>
        , then add its public key to your GitHub account. This only concerns rebases on GitHub.{' '}
        <code className='font-mono text-[0.9em]'>gh forkstack rebase</code> signs with your own Git
        setup.
      </Text>
    </>
  )
}

function ExtrasStep() {
  return (
    <>
      <Text>
        Two optional tools tidy up your fork after a PR merges, even one that isn’t in a stack. Turn
        them on or off, then merge the sample PR.
      </Text>
      <ExtrasExample />
      <Text>
        Both are off until you{' '}
        <Link href='/settings/extras' className={TEXT_LINK}>
          enable them for a fork
        </Link>
        . forkstack checks for merged PRs once per hour.
      </Text>
    </>
  )
}

function StartStep() {
  return (
    <>
      <Text>
        Install the CLI, sign in, and submit from any branch of your stack. You need the{' '}
        <a href='https://cli.github.com' className={TEXT_LINK}>
          GitHub CLI
        </a>{' '}
        first.
      </Text>
      <SetupCommands />
      <Text>
        Already have PRs that build on each other?{' '}
        <Link href='/stacks/new' className={TEXT_LINK}>
          Find and link them
        </Link>{' '}
        without the CLI. The{' '}
        <Link href='/docs/contributing' className={TEXT_LINK}>
          contributor guide
        </Link>{' '}
        covers PR descriptions, conflicts and every command.
      </Text>
    </>
  )
}
