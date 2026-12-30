import { Link } from '@void/react'
import type { ReactNode } from 'react'

export default function OnboardingLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className='mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6'>
        <span className='flex items-center gap-2 font-semibold'>
          <span className='i-lucide-layers' />
          forkstack
        </span>
        <Link href='/dashboard' className='btn-ghost'>
          Go to dashboard
        </Link>
      </header>
      <main className='mx-auto max-w-xl px-4 py-8 sm:px-6 sm:py-16'>{children}</main>
    </>
  )
}
