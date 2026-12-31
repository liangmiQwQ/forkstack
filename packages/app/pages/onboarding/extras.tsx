import { useRouter } from '@void/react'

import { ForkExtras } from '../../src/components/fork-extras.tsx'
import { SetupStep } from '../../src/components/setup-step.tsx'
import type { Props } from './extras.server.ts'

export default function OnboardingExtrasPage({ done, forks, availableForks }: Props) {
  const router = useRouter()

  return (
    <SetupStep
      step='extras'
      title='Keep your fork tidy'
      description='forkstack can clean up each time one of your PRs merges upstream, even if it isn’t part of a stack.'
      done={done}
    >
      <div className='card flex flex-col gap-4 p-5'>
        <ForkExtras
          forks={forks}
          availableForks={availableForks}
          callbackURL='/onboarding/extras'
          onSave={() => void router.refresh()}
        />
      </div>
    </SetupStep>
  )
}
