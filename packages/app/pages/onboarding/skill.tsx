import { Form, useForm } from '@void/react'

import { Commands } from '../../src/components/commands.tsx'
import { SetupStep } from '../../src/components/setup-step.tsx'
import type { Props } from './skill.server.ts'

const SKILL_COMMANDS = [
  { label: 'Add the stacked-prs skill', command: 'npx skills add liangmiQwQ/forkstack' }
]

export default function OnboardingSkillPage({ done }: Props) {
  return (
    <SetupStep
      step='skill'
      title='Add the agent skill'
      description='This optional skill helps your coding agent split changes into PRs and apply feedback to the right branch.'
      done={done}
      nextAction={done ? undefined : <ContinueToSigning />}
    >
      <Commands commands={SKILL_COMMANDS} />
    </SetupStep>
  )
}

function ContinueToSigning() {
  const form = useForm('/onboarding/skill?reviewed', {}, { throwOnError: false })

  return (
    <Form form={form} className='form-alert flex flex-col items-end gap-2'>
      <button type='submit' className='btn-solid px-4 py-2' disabled={form.pending}>
        Continue
        <span className='i-lucide-arrow-right' />
      </button>
    </Form>
  )
}
