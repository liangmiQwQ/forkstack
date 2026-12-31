import './setup-stack.css'
import { Link, useRouter, useShared } from '@void/react'
import { useState } from 'react'
import type { CSSProperties } from 'react'

import { SETUP_STEPS } from './setup-step.tsx'
import type { SetupStepInfo } from './setup-step.tsx'

/**
 * The setup as a stack, with one layer per step. A layer lands and takes its color once its step is done, and turns gray when the user skips it.
 * The layers spread out while the user works on them, and close when all of them are done.
 */
export function SetupStack() {
  const { path } = useRouter()
  const { setup } = useShared()
  const furthest = useFurthestStep(path)
  const complete = SETUP_STEPS.every(({ key }) => setup?.[key])
  const closed = complete && path.startsWith('/onboarding/done')

  return (
    <nav
      aria-label='Setup steps'
      className={`setup-stack ${closed ? 'setup-stack-closed' : ''}`}
      style={{ '--count': SETUP_STEPS.length } as CSSProperties}
    >
      <ol>
        {SETUP_STEPS.map((step, index) => (
          <Layer
            key={step.key}
            step={step}
            index={index}
            done={setup?.[step.key] ?? false}
            passed={index < furthest}
            current={path.startsWith(step.href)}
          />
        ))}
      </ol>
    </nav>
  )
}

// The layout stays mounted during onboarding, so steps the user passed count as skipped even after they go back.
function useFurthestStep(path: string): number {
  const step = path.startsWith('/onboarding/done')
    ? SETUP_STEPS.length
    : SETUP_STEPS.findIndex(({ href }) => path.startsWith(href))
  const [furthest, setFurthest] = useState(step)
  if (step > furthest) {
    setFurthest(step)
  }
  return Math.max(step, furthest)
}

function Layer({
  step,
  index,
  done,
  passed,
  current
}: {
  step: SetupStepInfo
  index: number
  done: boolean
  /** The user has been further than this step. */
  passed: boolean
  current: boolean
}) {
  const skipped = passed && !done && !current

  return (
    <li
      className={`setup-layer ${step.color}`}
      style={{ '--index': index } as CSSProperties}
      data-done={done}
      data-skipped={skipped}
      data-current={current}
    >
      <Link href={step.href} aria-current={current ? 'step' : undefined}>
        <span className='setup-plate'>
          <Plate />
          <span className='setup-icon'>
            <span className={step.icon} />
          </span>
        </span>
        <span className='setup-label'>
          {step.label}
          {done && <span className='i-lucide-check' role='img' aria-label='Done' />}
          {skipped && <span className='sr-only'>(skipped)</span>}
        </span>
      </Link>
    </li>
  )
}

// Flattens a square into the top face of a layer. `.setup-icon` uses the same numbers.
const FACE = 'matrix(0.87 0.46 -0.87 0.46 0 0)'
const FACE_RECT = { x: -50, y: -50, width: 100, height: 100, rx: 18 }

function Plate() {
  return (
    <svg viewBox='-80 -43 160 98' aria-hidden='true'>
      <g className='setup-side'>
        <rect {...FACE_RECT} transform={`translate(0 11) ${FACE}`} />
        {/* Joins both faces at their widest points. */}
        <rect x='-77.8' y='0' width='155.6' height='11' />
      </g>
      <rect {...FACE_RECT} transform={FACE} className='setup-face' />
      <rect {...FACE_RECT} transform={FACE} className='setup-ripple' />
    </svg>
  )
}
