import { Link, useRouter } from '@void/react'
import { useEffect } from 'react'
import type { ReactNode } from 'react'

/** The steps that set up a contributor, in order. Each one is a page. */
const SETUP_STEPS = ['/onboarding/cli', '/onboarding/agent', '/onboarding/signing'] as const

/** One screen of onboarding, with links to the steps around it. */
export function SetupStep({
  page,
  title,
  description,
  canSkip = false,
  children
}: {
  page: (typeof SETUP_STEPS)[number]
  title: string
  description: ReactNode
  /** Set while the step isn't done, so the way forward reads as skipping it. */
  canSkip?: boolean
  children: ReactNode
}) {
  const index = SETUP_STEPS.indexOf(page)
  const back = index > 0 ? SETUP_STEPS[index - 1] : '/onboarding'
  const next = SETUP_STEPS.at(index + 1) ?? '/onboarding/done'

  return (
    <div className='flex flex-col gap-6'>
      <p className='text-sm text-neutral-500'>
        Step {index + 1} of {SETUP_STEPS.length}
      </p>
      <OnboardingHeader title={title}>{description}</OnboardingHeader>
      {children}
      <footer className='mt-4 flex items-center justify-between gap-3'>
        <Link href={back} className='btn-ghost'>
          <span className='i-lucide-arrow-left' />
          Back
        </Link>
        <Link href={next} className={canSkip ? 'btn-soft' : 'btn-solid'}>
          {canSkip ? 'Skip for now' : 'Continue'}
          <span className='i-lucide-arrow-right' />
        </Link>
      </footer>
    </div>
  )
}

export function OnboardingHeader({ title, children }: { title: string; children: ReactNode }) {
  return (
    <header className='flex flex-col gap-2'>
      <h1 className='text-3xl font-semibold tracking-tight text-balance'>{title}</h1>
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
            : 'i-lucide-circle-dashed shrink-0 text-neutral-500'
        }
      />
      <span className={done ? '' : 'text-neutral-500'}>{done ? children : waiting}</span>
    </p>
  )
}
