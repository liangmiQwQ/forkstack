import { Form, useForm } from '@void/react'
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
      description={
        props.done
          ? 'Rebasing on GitHub drops commit signatures.'
          : 'Rebasing on GitHub drops commit signatures. If you skip this, rebases of signed commits wait for your OK.'
      }
      done={props.done}
    >
      {props.publicKey ? (
        <AddKeyToGithub publicKey={props.publicKey} done={props.done} />
      ) : (
        <SigningChoice {...props} />
      )}
    </SetupStep>
  )
}

function AddKeyToGithub({ publicKey, done }: { publicKey: string; done: boolean }) {
  return (
    <>
      {!done && (
        <div className='flex flex-col gap-4'>
          <p className='text-sm'>
            Add this public key to GitHub as a GPG key. Until then, forkstack can’t rebase your
            stacks.
          </p>
          <PublicKey publicKey={publicKey} />
        </div>
      )}
      <SetupStatus done={done} waiting='Waiting for the key on your GitHub account.'>
        Your key is on GitHub. Rebased commits stay Verified.
      </SetupStatus>
    </>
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
            ? 'Generate a key here, then add it to GitHub.'
            : 'This forkstack server has no SIGNING_KEY_SECRET, so it can’t store keys.'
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
    <Form form={form} className='form-alert'>
      <button type='submit' className='btn-solid' disabled={form.pending}>
        <span className='i-lucide-check' />
        Allow unsigned rebases
      </button>
    </Form>
  )
}
