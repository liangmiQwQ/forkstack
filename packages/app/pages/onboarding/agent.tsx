import { Commands } from '../../src/components/commands.tsx'
import { SetupStep } from '../../src/components/setup-step.tsx'

const SKILL_COMMANDS = [
  { label: 'Add the stacked-prs skill', command: 'npx skills add liangmiQwQ/forkstack' }
]

export default function OnboardingAgentPage() {
  return (
    <SetupStep
      page='/onboarding/agent'
      title='Set up your coding agent'
      description='This skill teaches your agent to split a change into a stack and apply review feedback to the right branch.'
    >
      <Commands commands={SKILL_COMMANDS} />
    </SetupStep>
  )
}
