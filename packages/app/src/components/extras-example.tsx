import { useState } from 'react'

const BRANCH = 'fix-docs-typo'

export function ExtrasExample() {
  const [cleanup, setCleanup] = useState(true)
  const [sync, setSync] = useState(true)
  const [merged, setMerged] = useState(false)

  return (
    <figure className='card overflow-hidden text-sm'>
      {/* The tools only act on PRs merged after they are enabled, so the choice is fixed after the merge. */}
      <fieldset
        disabled={merged}
        className='flex flex-col gap-2 border-b border-neutral-500/15 px-4 py-3 disabled:opacity-60'
      >
        <legend className='sr-only'>Extra Tools</legend>
        <Tool label='Delete merged branches' checked={cleanup} onChange={setCleanup} />
        <Tool label='Sync with upstream' checked={sync} onChange={setSync} />
      </fieldset>
      <figcaption className='flex items-center gap-2 px-4 pt-4 font-medium'>
        <span className='i-octicon-repo-forked-16' />
        Your fork
      </figcaption>
      {/* The key replays the results after a merge. */}
      <ul key={String(merged)} className='flex flex-col gap-1 p-4 pt-2'>
        <BranchRow name='main' status={mainStatus(merged, sync)} changed={merged} />
        <BranchRow
          name={BRANCH}
          status={branchStatus(merged, cleanup)}
          changed={merged}
          deleted={merged && cleanup}
        />
      </ul>
      <div className='flex items-center justify-between gap-3 border-t border-neutral-500/15 px-4 py-3'>
        <p role='status' className='text-neutral-600 dark:text-neutral-400'>
          {merged ? 'The PR merged upstream.' : 'One open PR.'}
        </p>
        <button
          type='button'
          className='btn-outline shrink-0 cursor-pointer'
          onClick={() => setMerged(!merged)}
        >
          <span className={merged ? 'i-lucide-rotate-ccw' : 'i-octicon-git-merge-16'} />
          {merged ? 'Reset' : 'Merge the PR'}
        </button>
      </div>
    </figure>
  )
}

function mainStatus(merged: boolean, sync: boolean) {
  if (!merged) {
    return 'Up to date'
  }
  return sync ? 'Synced with upstream' : '1 commit behind upstream'
}

function branchStatus(merged: boolean, cleanup: boolean) {
  if (!merged) {
    return 'Open PR'
  }
  return cleanup ? 'Deleted' : 'Merged, still in your fork'
}

function Tool({
  label,
  checked,
  onChange
}: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label className='flex w-fit cursor-pointer items-center gap-2'>
      <input
        type='checkbox'
        className='accent-neutral-900 dark:accent-white'
        checked={checked}
        onChange={event => onChange(event.target.checked)}
      />
      {label}
    </label>
  )
}

function BranchRow({
  name,
  status,
  changed,
  deleted = false
}: {
  name: string
  status: string
  changed: boolean
  deleted?: boolean
}) {
  return (
    <li className='flex items-center gap-2 py-1'>
      <span className='i-lucide-git-branch shrink-0 text-neutral-500' />
      <span className={`font-mono ${deleted ? 'text-neutral-500 line-through' : ''}`}>{name}</span>
      <span
        className={`ml-auto text-neutral-600 dark:text-neutral-400 ${changed ? 'motion-safe:animate-[appear_0.4s_ease-out]' : ''}`}
      >
        {status}
      </span>
    </li>
  )
}
