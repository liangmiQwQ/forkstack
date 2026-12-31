import { Form, useForm } from '@void/react'
import { useState } from 'react'
import type { ReactNode } from 'react'

import { renderFormSignInError } from './github-sign-in.tsx'

export function CreateKey({
  emails,
  page
}: {
  emails: string[]
  /** The page with the form. Its `create` action is `createSigningKeyAction`. */
  page: '/settings/signing' | '/onboarding/signing'
}) {
  const form = useForm(`${page}?create`, { email: emails[0] ?? '' }, { throwOnError: false })

  return (
    <Form
      form={form}
      className='form-alert flex flex-col items-start gap-3'
      renderError={renderFormSignInError(page)}
    >
      <label className='flex w-full flex-col gap-1.5 text-sm'>
        <span className='font-medium'>Committer email</span>
        <span className='text-neutral-500'>The noreply address keeps your email private.</span>
        <span className='input'>
          <span className='i-lucide-mail shrink-0 text-neutral-500' />
          <select
            value={form.data.email}
            onChange={event => form.setData('email', event.target.value)}
            className='min-w-0 flex-1 bg-transparent outline-none'
          >
            {emails.map(email => (
              <option key={email} value={email}>
                {email}
              </option>
            ))}
          </select>
        </span>
      </label>
      <button type='submit' className='btn-solid' disabled={form.pending}>
        <span className='i-lucide-key-round' />
        Generate key
      </button>
    </Form>
  )
}

/** The key to add on GitHub, with the buttons to do it. */
export function PublicKey({ publicKey, children }: { publicKey: string; children?: ReactNode }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    await navigator.clipboard.writeText(publicKey)
    setCopied(true)
  }

  return (
    <>
      <textarea
        readOnly
        value={publicKey}
        rows={10}
        aria-label='Public key'
        className='w-full resize-none rounded-lg border border-neutral-500/25 bg-transparent p-3 font-mono text-xs'
      />
      <div className='flex flex-wrap gap-3'>
        <button type='button' className='btn-outline' onClick={() => void copy()}>
          <span className={copied ? 'i-lucide-check' : 'i-lucide-copy'} />
          {copied ? 'Copied' : 'Copy public key'}
        </button>
        <a
          href='https://github.com/settings/gpg/new'
          target='_blank'
          rel='noreferrer'
          className='btn-outline'
        >
          <span className='i-lucide-external-link' />
          Add to GitHub
        </a>
        {children}
      </div>
    </>
  )
}
