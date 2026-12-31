import { Link } from '@void/react'

import { OnboardingHeader, SETUP_STEPS } from '../../src/components/setup-step.tsx'
import type { Props } from './done.server.ts'

export default function OnboardingDonePage({ setup }: Props) {
  const complete = SETUP_STEPS.every(({ key }) => setup[key])

  return (
    <div className='my-auto flex flex-col gap-8'>
      <OnboardingHeader title='You’re ready'>
        {complete
          ? 'You’ve finished the guide. You can change signing and fork options in Settings.'
          : 'forkstack works without the steps you skipped. Pick one from the stack to go back to it.'}
      </OnboardingHeader>
      <div className='flex flex-wrap items-center gap-3'>
        <Link href='/dashboard' className='btn-solid px-4 py-2.5'>
          Go to dashboard
          <span className='i-lucide-arrow-right' />
        </Link>
        <Link href='/docs' className='btn-outline px-4 py-2.5'>
          <span className='i-lucide-book-open' />
          Read the docs
        </Link>
      </div>
    </div>
  )
}
