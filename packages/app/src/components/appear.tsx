import type { ReactNode } from 'react'

const DELAY_MS = 300

/** Fades in after the items with a lower `index`, so a list plays one line at a time. */
export function Appear({
  index,
  className = '',
  children
}: {
  index: number
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={`motion-safe:animate-[appear_0.3s_ease-out_backwards] ${className}`}
      // oxlint-disable-next-line react-perf/jsx-no-new-object-as-prop -- the React Compiler memoizes it.
      style={{ animationDelay: `${index * DELAY_MS}ms` }}
    >
      {children}
    </div>
  )
}
