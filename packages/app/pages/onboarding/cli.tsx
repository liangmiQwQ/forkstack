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
          Sign in to{' '}
          <a
            href='https://cli.github.com'
            target='_blank'
            rel='noreferrer'
            className='text-current underline underline-offset-4'
          >
            GitHub CLI
          </a>{' '}
          with <code className='whitespace-nowrap'>gh auth login</code>.
        </>
      }
      done={done}
    >
      <Commands commands={CLI_SETUP_COMMANDS} />
      <SetupStatus done={done} waiting='Waiting for terminal sign-in.'>
        The CLI is signed in.
      </SetupStatus>
    </SetupStep>
  )
}
