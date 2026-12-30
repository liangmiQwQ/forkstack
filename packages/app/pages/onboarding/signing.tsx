import { SetupStatus, SetupStep } from '../../src/components/setup-step.tsx'
import { CreateKey, PublicKey } from '../../src/components/signing-key.tsx'
import type { Props } from './signing.server.ts'

export default function OnboardingSigningPage(props: Props) {
  return (
    <SetupStep
      page='/onboarding/signing'
      title='Keep your commits signed'
      description='Rebasing on GitHub drops commit signatures. With a key, forkstack signs the new commits as you. Skip this if you don’t sign commits.'
      canSkip={!props.onGithub}
    >
      <SigningSetup {...props} />
    </SetupStep>
  )
}

function SigningSetup({ configured, publicKey, onGithub, emails }: Props) {
  if (!configured) {
    return (
      <p className='text-sm text-neutral-500'>
        This forkstack server has no SIGNING_KEY_SECRET, so it can&apos;t store signing keys.
      </p>
    )
  }
  if (!publicKey) {
    return <CreateKey emails={emails} page='/onboarding/signing' />
  }

  return (
    <div className='flex flex-col gap-4'>
      {!onGithub && (
        <>
          <p className='text-sm'>
            Now add this public key to GitHub as a GPG key. Until then, forkstack can&apos;t rebase
            your stacks.
          </p>
          <PublicKey publicKey={publicKey} />
        </>
      )}
      <SetupStatus done={onGithub} waiting='Waiting for the key on your GitHub account.'>
        Your signing key is on GitHub.
      </SetupStatus>
    </div>
  )
}
