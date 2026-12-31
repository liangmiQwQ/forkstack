import { Form, Link, useForm, useRouter } from '@void/react'
import { useState } from 'react'
import type { ReactNode } from 'react'

import { SetupStatus, SetupStep } from '../../src/components/setup-step.tsx'
import { CreateKey, PublicKey } from '../../src/components/signing-key.tsx'
import type { Props } from './signing.server.ts'

export default function OnboardingSigningPage(props: Props) {
  return (
    <SetupStep
      step='signing'
      title='Sign rebased commits'
      description='Rebasing drops commit signatures.'
      done={props.done}
      nextAction={
        props.done ? undefined : (
          <button type='button' disabled className='btn-solid px-4 py-2'>
            Continue
            <span className='i-lucide-arrow-right' />
          </button>
        )
      }
    >
      {props.publicKey ? (
        <AddKeyToGithub key={props.publicKey} {...props} publicKey={props.publicKey} />
      ) : (
        <SigningChoice {...props} />
      )}
    </SetupStep>
  )
}

function AddKeyToGithub({
  publicKey,
  done,
  configured,
  keyCheckFailed
}: Props & { publicKey: string }) {
  if (!configured) {
    return (
      <p role='alert'>
        This server can’t use your signing key. Ask the administrator to restore the signing secret.
      </p>
    )
  }

  if (done) {
    return (
      <SetupStatus done waiting=''>
        Your key is on GitHub.
      </SetupStatus>
    )
  }

  return <ConfirmKey publicKey={publicKey} keyCheckFailed={keyCheckFailed} />
}

function ConfirmKey({ publicKey, keyCheckFailed }: { publicKey: string; keyCheckFailed: boolean }) {
  const router = useRouter()
  const [state, setState] = useState<'open' | 'checking' | 'missing' | 'error'>('open')

  async function check() {
    setState('checking')
    try {
      // A match replaces this form with the success message from the loader.
      await router.refresh()
      setState('missing')
    } catch {
      setState('error')
    }
  }

  if (state === 'checking') {
    return (
      <p role='status' className='flex items-center gap-2 text-sm text-neutral-500'>
        <span className='i-lucide-loader-circle motion-safe:animate-spin' />
        Checking GitHub…
      </p>
    )
  }

  if (state !== 'open') {
    return (
      <div className='flex flex-col gap-4'>
        <p role='status' className='text-sm'>
          {state === 'missing' && !keyCheckFailed
            ? 'This key isn’t on GitHub yet.'
            : 'Couldn’t check GitHub. Try again.'}
        </p>
        <div className='flex flex-wrap gap-3'>
          <button type='button' className='btn-solid' onClick={() => void check()}>
            Check again
          </button>
          <button type='button' className='btn-outline' onClick={() => setState('open')}>
            Show public key
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className='flex flex-col gap-4'>
      {keyCheckFailed && <p role='alert'>Couldn’t check GitHub. Try again.</p>}
      <p className='text-sm'>
        To enable rebases, add this GPG key to GitHub or{' '}
        <Link href='/settings/signing' className='underline underline-offset-4'>
          delete it in Settings
        </Link>
        .
      </p>
      <PublicKey publicKey={publicKey}>
        <button
          type='button'
          className='btn-solid max-sm:w-full sm:ml-auto'
          onClick={() => void check()}
        >
          <span className='i-lucide-check' />
          I’ve added it
        </button>
      </PublicKey>
    </div>
  )
}

function SigningChoice({ done, configured, emails }: Props) {
  // Without a key, the step is done only when unsigned rebases are allowed.
  const [choice, setChoice] = useState<'key' | 'unsigned'>(done || !configured ? 'unsigned' : 'key')

  return (
    <fieldset className='card divide-y divide-neutral-500/15'>
      <legend className='sr-only'>What forkstack does with signatures</legend>
      <Choice
        title='Sign them as me'
        note={
          configured
            ? 'Generate a key and add it to GitHub.'
            : 'This server can’t store signing keys.'
        }
        checked={choice === 'key'}
        disabled={!configured}
        onSelect={() => setChoice('key')}
      >
        <CreateKey emails={emails} page='/onboarding/signing' />
      </Choice>
      <Choice
        title='Leave them unsigned'
        note='Rebased commits lose their Verified badge.'
        checked={choice === 'unsigned'}
        onSelect={() => setChoice('unsigned')}
      >
        {done ? (
          <SetupStatus done waiting=''>
            Unsigned rebases are allowed.
          </SetupStatus>
        ) : (
          <AllowUnsigned />
        )}
      </Choice>
    </fieldset>
  )
}

function Choice({
  title,
  note,
  checked,
  disabled = false,
  onSelect,
  children
}: {
  title: string
  note: string
  checked: boolean
  disabled?: boolean
  onSelect: () => void
  /** What to do next, shown while this choice is selected. */
  children: ReactNode
}) {
  return (
    <div className='p-4'>
      <label className='flex cursor-pointer items-start gap-3 has-disabled:cursor-default has-disabled:opacity-50'>
        <input
          type='radio'
          name='signing'
          className='mt-1 accent-neutral-900 dark:accent-white'
          checked={checked}
          disabled={disabled}
          onChange={onSelect}
        />
        <span className='flex flex-col gap-0.5'>
          <span className='font-medium'>{title}</span>
          <span className='text-sm text-neutral-500'>{note}</span>
        </span>
      </label>
      {checked && <div className='mt-4 pl-6'>{children}</div>}
    </div>
  )
}

function AllowUnsigned() {
  const form = useForm('/onboarding/signing?allowUnsigned', {}, { throwOnError: false })

  return (
    <Form form={form} className='form-alert flex flex-col items-start gap-3'>
      <p className='text-sm'>
        This allows unsigned rebases without asking across all your stacks. Branches that require
        signatures still need a key.
      </p>
      <button type='submit' className='btn-solid' disabled={form.pending}>
        <span className='i-lucide-check' />
        Allow unsigned rebases
      </button>
    </Form>
  )
}
