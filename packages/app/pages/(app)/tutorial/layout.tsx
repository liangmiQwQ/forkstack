import { Link } from '@void/react'
import type { ReactNode } from 'react'

import { TUTORIAL_STEPS } from '../../../src/tutorial.ts'

export default function TutorialLayout({ children }: { children: ReactNode }) {
  return (
    <div className='flex flex-col gap-5 sm:gap-8'>
      <h1 className='text-2xl font-semibold'>Tutorial</h1>

      <div className='flex flex-col gap-8 md:flex-row'>
        {/* Phones move with the links under each step. */}
        <nav className='flex shrink-0 flex-col gap-1 max-md:hidden md:w-48' aria-label='Tutorial'>
          {TUTORIAL_STEPS.map(step => (
            <Link key={step.slug} href={`/tutorial/${step.slug}`} className='nav-link'>
              <span className={step.icon} />
              {step.title}
            </Link>
          ))}
        </nav>

        <div className='min-w-0 max-w-2xl flex-1'>{children}</div>
      </div>
    </div>
  )
}
