import { Link } from '@void/react'

import { OnboardingHeader } from '../../src/components/setup-step.tsx'
import { StackPreview } from '../../src/components/stack-example.tsx'

export default function OnboardingPage() {
  return (
    <div className='flex flex-col gap-8'>
      <OnboardingHeader title='Welcome to forkstack'>
        Split a large change into small PRs that build on each other. forkstack links them, gives
        each one its own diff, and rebases the rest after every merge.
      </OnboardingHeader>
      <StackPreview />

      <section className='flex flex-col gap-3'>
        <h2 className='font-medium'>What do you want to do first?</h2>
        <RoleLink
          href='/onboarding/cli'
          icon='i-octicon-repo-forked-16'
          title='Contribute from a fork'
          description='Set up the CLI, your coding agent and signed commits.'
        />
        <RoleLink
          href='/onboarding/maintainer'
          icon='i-octicon-git-merge-16'
          title='Review and merge stacks'
          description='See what changes for you as a maintainer. Nothing to install.'
        />
      </section>
    </div>
  )
}

function RoleLink({
  href,
  icon,
  title,
  description
}: {
  href: '/onboarding/cli' | '/onboarding/maintainer'
  icon: string
  title: string
  description: string
}) {
  return (
    <Link
      href={href}
      className='card flex items-center gap-4 p-4 hover:bg-neutral-500/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500'
    >
      <span className={`${icon} shrink-0 text-xl`} />
      <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
        <span className='font-medium'>{title}</span>
        <span className='text-sm text-neutral-500'>{description}</span>
      </span>
      <span className='i-lucide-chevron-right shrink-0 text-neutral-500' />
    </Link>
  )
}
