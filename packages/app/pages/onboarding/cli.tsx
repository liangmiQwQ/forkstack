import { CLI_SETUP_COMMANDS } from '../../src/cli-setup.ts'
import { Commands } from '../../src/components/commands.tsx'
import { SetupStatus, SetupStep } from '../../src/components/setup-step.tsx'
import type { Props } from './cli.server.ts'

export default function OnboardingCliPage({ done }: Props) {
  return (
    <SetupStep
      step='cli'
      title='Install the CLI'
      description={
        <>
          Submit your own stack, or check out one you’re reviewing. You need the{' '}
          <a
            href='https://cli.github.com'
            target='_blank'
            rel='noreferrer'
            className='text-current underline underline-offset-4'
          >
            GitHub CLI
          </a>{' '}
          first.
        </>
      }
      done={done}
    >
      <Commands commands={CLI_SETUP_COMMANDS} />
      <SetupStatus done={done} waiting='Waiting for you to sign in from the terminal.'>
        The CLI is signed in.
      </SetupStatus>
    </SetupStep>
  )
}
