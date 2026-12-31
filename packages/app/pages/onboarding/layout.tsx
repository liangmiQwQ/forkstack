import type { ReactNode } from 'react'

import { SetupStack } from '../../src/components/setup-stack.tsx'

export default function OnboardingLayout({ children }: { children: ReactNode }) {
  return (
    <div className='grid min-h-dvh max-lg:grid-rows-[auto_1fr] lg:grid-cols-[3fr_2fr]'>
      <aside className='setup-panel grid h-64 place-items-center overflow-hidden border-neutral-500/20 max-lg:border-b lg:sticky lg:top-0 lg:order-last lg:h-dvh lg:border-l'>
        <SetupStack />
      </aside>
      <main className='mx-auto flex w-full max-w-xl min-w-0 flex-col gap-10 px-5 py-8 sm:px-8 sm:py-10'>
        {children}
      </main>
    </div>
  )
}
