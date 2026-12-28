import { useState } from 'react'

/** The commands that take a new contributor to a first stack, each with a copy button. */
export function SetupCommands() {
  return (
    <div className='card flex min-w-0 flex-col gap-5 bg-neutral-950 p-5 font-mono text-[0.8125rem] text-neutral-100 sm:p-6 sm:text-sm'>
      <Command
        label='Install with GitHub CLI'
        command='gh extension install liangmiQwQ/gh-forkstack'
      />
      <Command label='Sign in once' command='gh forkstack login' />
      <Command label='Submit your stack' command='gh forkstack submit' />
    </div>
  )
}

function Command({ label, command }: { label: string; command: string }) {
  const [message, setMessage] = useState('')

  async function copy() {
    try {
      await navigator.clipboard.writeText(command)
      setMessage('Copied')
    } catch {
      setMessage('Select the command to copy it manually.')
    }
    setTimeout(() => setMessage(''), 2000)
  }

  return (
    <div className='flex items-end gap-2'>
      <div className='min-w-0 flex-1'>
        <div className='mb-1 text-neutral-400'># {label}</div>
        <span className='text-neutral-400 select-none'>$ </span>
        <code className='break-words select-all'>{command}</code>
        <span role='status' className={message === 'Copied' ? 'sr-only' : 'block text-neutral-400'}>
          {message}
        </span>
      </div>
      <button
        type='button'
        className='btn-ghost -mr-2 -mb-1 cursor-pointer text-neutral-300 hover:bg-neutral-800'
        aria-label={`Copy ${command}`}
        onClick={() => void copy()}
      >
        <span
          className={message === 'Copied' ? 'i-lucide-check text-green-400' : 'i-lucide-copy'}
        />
      </button>
    </div>
  )
}
