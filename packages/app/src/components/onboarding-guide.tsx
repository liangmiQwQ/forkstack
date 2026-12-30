import type { ReactNode } from 'react'

export interface GuideItem {
  icon: string
  title: string
  text: ReactNode
}

/** What to do with a stack, one short line per action, in order. */
export function OnboardingGuide({ items }: { items: GuideItem[] }) {
  return (
    <ol className='card divide-y divide-neutral-500/15'>
      {items.map(({ icon, title, text }) => (
        <li key={title} className='flex gap-4 p-4'>
          <span className={`${icon} mt-0.5 shrink-0 text-lg`} />
          <div className='flex min-w-0 flex-col gap-0.5'>
            <h2 className='font-medium'>{title}</h2>
            <p className='text-sm leading-relaxed text-neutral-600 dark:text-neutral-400'>{text}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
