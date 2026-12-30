import { CLI_SETUP_COMMANDS } from '../../src/cli-setup.ts'
import { Commands } from '../../src/components/commands.tsx'
import { SetupStatus, SetupStep } from '../../src/components/setup-step.tsx'
import type { Props } from './cli.server.ts'

export default function OnboardingCliPage({ signedIn }: Props) {
  return (
    <SetupStep
      page='/onboarding/cli'
      title='Install the CLI'
      description={
        <>
          One command pushes your branches, opens a PR for each and links them as a stack. You need
          the{' '}
          <a
            href='https://cli.github.com'
            target='_blank'
            rel='noreferrer'
            className='underline underline-offset-4'
          >
            GitHub CLI
          </a>{' '}
          first.
        </>
      }
      canSkip={!signedIn}
    >
      <Commands commands={CLI_SETUP_COMMANDS} />
      <SetupStatus done={signedIn} waiting='Waiting for you to sign in from the terminal.'>
        The CLI is signed in.
      </SetupStatus>
    </SetupStep>
  )
}
