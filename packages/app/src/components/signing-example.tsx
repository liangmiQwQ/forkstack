import { useState } from 'react'

import { Appear } from './appear.tsx'

const VERIFIED = {
  icon: 'i-octicon-verified-16 text-green-700 dark:text-green-400',
  label: 'Verified'
}
const UNSIGNED = { icon: 'i-octicon-git-commit-16 text-neutral-500', label: 'Unsigned' }

type Result = typeof VERIFIED

interface Situation {
  label: string
  verdict: string
  reason: string
  now: Result
  withoutKey: Result
}

const SITUATIONS: Situation[] = [
  {
    label: 'I don’t sign commits',
    verdict: 'You don’t need a signing key.',
    reason: 'Rebases run on their own after each merge.',
    now: UNSIGNED,
    withoutKey: UNSIGNED
  },
  {
    label: 'I sign my commits',
    verdict: 'Add a signing key.',
    reason: 'Without one, rebases wait until you agree to lose the signatures.',
    now: VERIFIED,
    withoutKey: {
      icon: 'i-lucide-circle-pause text-amber-600 dark:text-amber-400',
      label: 'Waits for you'
    }
  },
  {
    label: 'Upstream requires signatures',
    verdict: 'You need a signing key.',
    reason:
      'Without one, forkstack can’t rebase on GitHub, and you rebase locally after each merge.',
    now: VERIFIED,
    withoutKey: { icon: 'i-lucide-circle-x text-red-600 dark:text-red-400', label: 'Can’t rebase' }
  }
]

/** Answers whether a contributor needs a signing key, from how their commits are signed today. */
export function SigningExample() {
  const [situation, setSituation] = useState(SITUATIONS[0])

  return (
    <figure className='card overflow-hidden text-sm'>
      <fieldset className='flex flex-col gap-1 border-b border-neutral-500/15 p-2'>
        <legend className='sr-only'>How do you sign commits?</legend>
        {SITUATIONS.map(option => (
          <label
            key={option.label}
            className='flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-neutral-500/5 has-[:checked]:bg-neutral-500/10'
          >
            <input
              type='radio'
              name='situation'
              className='accent-neutral-900 dark:accent-white'
              checked={option === situation}
              onChange={() => setSituation(option)}
            />
            {option.label}
          </label>
        ))}
      </fieldset>
      <p role='status' className='px-4 pt-4'>
        <span className='font-medium'>{situation.verdict}</span>{' '}
        <span className='text-neutral-600 dark:text-neutral-400'>{situation.reason}</span>
      </p>
      {/* The key replays the results for each answer. */}
      <dl key={situation.label} className='flex flex-col gap-1 p-4'>
        <ResultRow name='Your commits now' result={situation.now} index={0} />
        <ResultRow name='Rebased without a key' result={situation.withoutKey} index={1} />
        <ResultRow name='Rebased with a key' result={VERIFIED} index={2} />
      </dl>
    </figure>
  )
}

function ResultRow({ name, result, index }: { name: string; result: Result; index: number }) {
  return (
    <Appear index={index} className='flex items-center justify-between gap-3 py-1'>
      <dt className='text-neutral-600 dark:text-neutral-400'>{name}</dt>
      <dd className='flex items-center gap-1.5'>
        <span className={result.icon} />
        {result.label}
      </dd>
    </Appear>
  )
}
