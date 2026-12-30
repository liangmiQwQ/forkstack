import { Link } from '@void/react'

import { OnboardingGuide } from '../../src/components/onboarding-guide.tsx'
import type { GuideItem } from '../../src/components/onboarding-guide.tsx'
import { OnboardingHeader } from '../../src/components/setup-step.tsx'

const MAINTAINER_GUIDE: GuideItem[] = [
  {
    icon: 'i-octicon-file-diff-16',
    title: 'Review one PR at a time',
    text: 'GitHub’s diff also contains every PR below it. Use Review diff in the forkstack comment to see only that PR’s changes.'
  },
  {
    icon: 'i-octicon-git-merge-16',
    title: 'Merge from the bottom',
    text: 'Any merge method works. Merging a higher PR first also merges every PR below it.'
  },
  {
    icon: 'i-lucide-refresh-cw',
    title: 'Wait for the rebase',
    text: 'forkstack rebases the rest within a few minutes. Then the next PR is ready to merge.'
  }
]

export default function OnboardingMaintainerPage() {
  return (
    <div className='flex flex-col gap-6'>
      <OnboardingHeader title='You’re ready to review stacks'>
        There’s nothing to install, and your repository needs no setup. forkstack comments on each
        PR of a stack, and you keep working on GitHub.
      </OnboardingHeader>
      <OnboardingGuide items={MAINTAINER_GUIDE} />
      <footer className='mt-4 flex flex-wrap items-center gap-3'>
        <Link href='/docs/maintainers' className='btn-solid'>
          <span className='i-lucide-book-open' />
          Read the maintainers guide
        </Link>
        <Link href='/onboarding/cli' className='btn-outline'>
          <span className='i-octicon-repo-forked-16' />
          Set up contributing too
        </Link>
      </footer>
    </div>
  )
}
