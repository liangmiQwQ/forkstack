import { useState } from 'react'

import { Appear } from './appear.tsx'
import { STACK } from './stack-example.tsx'
import { PrList, PrStateIcon } from './stack.tsx'

const OPEN_PR = { state: 'OPEN', isDraft: false } as const

// Bottom branch first, since each one is created on top of the last.
const LAYERS = STACK.toReversed()

interface Scene {
  action: string
  commands: string[]
  output: string[]
}

// Each click runs the next scene. The output matches what the CLI prints.
const SCENES: Scene[] = [
  ...LAYERS.map((pr, index) => ({
    action: `Commit ${pr.branch}`,
    commands: [
      `git switch -c ${pr.branch}${index === 0 ? ' main' : ''}`,
      `git commit -m "${pr.title}"`
    ],
    output: []
  })),
  {
    action: 'Submit the stack',
    commands: ['gh forkstack submit'],
    output: [
      `Pushed ${LAYERS.map(pr => pr.branch).join(', ')} to you/parser`,
      ...LAYERS.map(pr => `Opened #${pr.number}`),
      'Linked the stack on forkstack.'
    ]
  }
]

const HINTS = [
  'Start with the first step.',
  'Build the next step on top.',
  'One more branch.',
  'Three branches, ready to submit.',
  'Three linked PRs, one per branch.'
]

export function SubmitExample() {
  const [played, setPlayed] = useState(0)
  const scene = played > 0 ? SCENES[played - 1] : null
  const next = played < SCENES.length ? SCENES[played] : null
  const submitted = !next
  // Top branch first, like every other list of a stack.
  const layers = LAYERS.slice(0, played).toReversed()

  return (
    <figure className='card overflow-hidden text-sm'>
      {/* The key replays the typing for each scene. */}
      <Terminal key={played} scene={scene} />
      <div className='flex min-h-42 flex-col justify-end p-3'>
        <PrList baseRef='main'>
          {layers.map(pr => (
            <LayerRow key={pr.number} pr={pr} submitted={submitted} />
          ))}
        </PrList>
      </div>
      <div className='flex items-center justify-between gap-3 border-t border-neutral-500/15 px-4 py-3'>
        <p role='status' className='text-neutral-600 dark:text-neutral-400'>
          {HINTS[played]}
        </p>
        <button
          type='button'
          className='btn-outline shrink-0 cursor-pointer'
          onClick={() => setPlayed(next ? played + 1 : 0)}
        >
          <span className={next ? 'i-lucide-play' : 'i-lucide-rotate-ccw'} />
          {next ? next.action : 'Reset'}
        </button>
      </div>
    </figure>
  )
}

function Terminal({ scene }: { scene: Scene | null }) {
  const commands = scene?.commands ?? []
  const output = scene?.output ?? []

  return (
    <div className='min-h-43 bg-neutral-950 p-4 font-mono text-xs leading-6 text-neutral-100 sm:text-[0.8125rem]'>
      {commands.map((command, index) => (
        <Appear key={command} index={index}>
          <span className='text-neutral-400 select-none'>$ </span>
          {command}
        </Appear>
      ))}
      {output.map((line, index) => (
        <Appear key={line} index={commands.length + index}>
          <span className='text-neutral-400'>{line}</span>
        </Appear>
      ))}
      {!scene && <span className='text-neutral-400 select-none'>$ </span>}
    </div>
  )
}

// The PR appears together with its "Opened" line, which follows the command and the "Pushed" line.
const FIRST_OPENED_LINE = 2

function LayerRow({ pr, submitted }: { pr: (typeof STACK)[number]; submitted: boolean }) {
  const line = FIRST_OPENED_LINE + LAYERS.indexOf(pr)

  return (
    <li className='flex gap-1 motion-safe:animate-[rebase_0.5s_ease-out]'>
      <span className='flex w-6 shrink-0 flex-col items-center gap-1 pt-2.5 pb-0.5'>
        <span className='relative flex'>
          <span className='i-lucide-git-branch text-neutral-500' />
          {submitted && (
            // The background hides the branch icon underneath.
            <Appear index={line} className='absolute inset-0 flex bg-white dark:bg-neutral-950'>
              <PrStateIcon pr={OPEN_PR} />
            </Appear>
          )}
        </span>
        <span className='w-px flex-1 bg-neutral-500/30' />
      </span>
      <span className='flex min-w-0 flex-1 items-center justify-between gap-2 p-2'>
        <span className='truncate font-mono text-[0.8125rem]'>{pr.branch}</span>
        {submitted && (
          <Appear index={line} className='flex min-w-0 items-center gap-2'>
            <span className='truncate font-medium max-sm:hidden'>{pr.title}</span>
            <span className='font-mono text-xs text-neutral-500'>#{pr.number}</span>
          </Appear>
        )}
      </span>
    </li>
  )
}
