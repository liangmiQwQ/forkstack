import { Link } from '@void/react'

import { OnboardingGuide } from '../../src/components/onboarding-guide.tsx'
import type { GuideItem } from '../../src/components/onboarding-guide.tsx'
import { OnboardingHeader } from '../../src/components/setup-step.tsx'

const FIRST_STACK: GuideItem[] = [
  {
    icon: 'i-lucide-git-branch-plus',
    title: 'Branch',
    text: 'Commit each step on its own branch, on top of the last one.'
  },
  {
    icon: 'i-lucide-layers',
    title: 'Submit',
    text: (
      <>
        Run <code className='font-mono text-[0.9em]'>gh forkstack submit</code> to open and link the
        PRs. Run it again after any change.
      </>
    )
  },
  {
    icon: 'i-octicon-git-merge-16',
    title: 'Merge',
    text: (
      <>
        Maintainers merge from the bottom, and forkstack rebases the rest. Run{' '}
        <code className='font-mono text-[0.9em]'>gh forkstack sync</code> to update your local
        branches.
      </>
    )
  }
]

export default function OnboardingDonePage() {
  return (
    <div className='flex flex-col gap-6'>
      <OnboardingHeader title='Start your first stack'>
        You can change your setup in Settings at any time. Here is how a stack goes.
      </OnboardingHeader>
      <OnboardingGuide items={FIRST_STACK} />
      <footer className='mt-4 flex flex-wrap items-center gap-3'>
        <Link href='/dashboard' className='btn-solid'>
          Go to dashboard
          <span className='i-lucide-arrow-right' />
        </Link>
        <Link href='/stacks/new' className='btn-outline'>
          <span className='i-lucide-search' />
          Link PRs I already opened
        </Link>
      </footer>
    </div>
  )
}
