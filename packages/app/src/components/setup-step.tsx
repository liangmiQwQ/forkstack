import { Link, useRouter } from '@void/react'
import { useEffect } from 'react'
import type { ReactNode } from 'react'

import type { Setup } from '../setup.ts'

export interface SetupStepInfo {
  key: keyof Setup
  href: '/onboarding/cli' | '/onboarding/skill' | '/onboarding/signing' | '/onboarding/extras'
  label: string
  icon: string
  /** The color of its layer once the step is done. */
  color: string
}

/** The steps of onboarding, in order. Each one is a page and a layer of the `SetupStack`, from the bottom up. */
export const SETUP_STEPS: SetupStepInfo[] = [
  {
    key: 'cli',
    href: '/onboarding/cli',
    label: 'CLI',
    icon: 'i-lucide-square-terminal',
    color: 'text-teal-600'
  },
  {
    key: 'skill',
    href: '/onboarding/skill',
    label: 'Skill',
    icon: 'i-lucide-bot',
    color: 'text-blue-500'
  },
  {
    key: 'signing',
    href: '/onboarding/signing',
    label: 'Signing key',
    icon: 'i-lucide-key-round',
    color: 'text-violet-500'
  },
  {
    key: 'extras',
    href: '/onboarding/extras',
    label: 'Extras',
    icon: 'i-lucide-git-fork',
    color: 'text-pink-600'
  }
]

/** One setting of onboarding, with links to the steps around it. */
export function SetupStep({
  step,
  title,
  description,
  done,
  nextAction,
  children
}: {
  step: keyof Setup
  title: string
  description: ReactNode
  done: boolean
  /** Replaces the forward link when continuing needs to submit a form. */
  nextAction?: ReactNode
  children: ReactNode
}) {
  const index = SETUP_STEPS.findIndex(({ key }) => key === step)
  const previous = index > 0 ? SETUP_STEPS[index - 1] : null
  const next = SETUP_STEPS.at(index + 1)?.href ?? '/onboarding/done'

  return (
    <>
      <div className='my-auto flex flex-col gap-6'>
        <OnboardingHeader title={title}>{description}</OnboardingHeader>
        {children}
      </div>
      <footer className='flex items-center justify-between gap-3'>
        <Link href={previous?.href ?? '/dashboard'} className='btn-ghost -ml-2 py-2'>
          <span className='i-lucide-arrow-left' />
          {previous ? 'Back' : 'Go to dashboard'}
        </Link>
        {nextAction ?? (
          <Link href={next} className={`px-4 py-2 ${done ? 'btn-solid' : 'btn-soft'}`}>
            {done ? 'Continue' : 'Skip for now'}
            <span className='i-lucide-arrow-right' />
          </Link>
        )}
      </footer>
    </>
  )
}

export function OnboardingHeader({ title, children }: { title: string; children: ReactNode }) {
  return (
    <header className='flex flex-col gap-3'>
      <h1 className='text-3xl font-semibold tracking-[-0.03em] text-balance sm:text-4xl'>
        {title}
      </h1>
      <p className='leading-relaxed text-pretty text-neutral-600 dark:text-neutral-400'>
        {children}
      </p>
    </header>
  )
}

/** Tells whether a step finished outside this page, and checks again when the user comes back to the tab. */
export function SetupStatus({
  done,
  waiting,
  children
}: {
  done: boolean
  waiting: string
  /** What to show once the step is done. */
  children: ReactNode
}) {
  const router = useRouter()

  useEffect(() => {
    const refresh = () => {
      if (!done) {
        void router.refresh()
      }
    }
    window.addEventListener('focus', refresh)
    return () => window.removeEventListener('focus', refresh)
  }, [done, router])

  return (
    <p role='status' className='flex items-center gap-2 text-sm'>
      <span
        className={
          done
            ? 'i-lucide-circle-check shrink-0 text-green-700 dark:text-green-400'
            : 'i-lucide-loader-circle shrink-0 text-neutral-500 motion-safe:animate-spin'
        }
      />
      <span className={done ? '' : 'text-neutral-500'}>{done ? children : waiting}</span>
    </p>
  )
}
