import type { PullRequest } from '@forkstack/core/discovery'
import { Link } from '@void/react'

import type { MergedStack } from '../merged-stacks.ts'
import { ArchiveDate, PrStateIcon, StackRepo } from './stack.tsx'

const MERGED = { state: 'MERGED', isDraft: false } as const
const MONTH = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' })

export function MergedList({ stacks, query }: { stacks: MergedStack[]; query: string }) {
  const months = new Map<string, MergedStack[]>()
  for (const stack of stacks) {
    const month = MONTH.format(new Date(stack.archivedAt))
    const group = months.get(month) ?? []
    group.push(stack)
    months.set(month, group)
  }

  return (
    <div className='flex flex-col gap-8'>
      {[...months].map(([month, group]) => (
        <section key={month}>
          <h2 className='mb-3 text-sm font-medium text-neutral-500'>{month}</h2>
          <ul className='flex flex-col gap-4'>
            {group.map(stack => (
              <li key={stack.id}>
                <MergedCard stack={stack} query={query} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

function MergedCard({ stack, query }: { stack: MergedStack; query: string }) {
  return (
    <article className='card overflow-hidden'>
      <header className='card-header'>
        <StackRepo repo={stack.repo} />
        <div className='flex items-center gap-3'>
          <span className='text-xs text-neutral-500'>
            Merged <ArchiveDate date={stack.archivedAt} />
          </span>
          <Link href={`/stacks/${stack.id}`} className='btn-ghost'>
            <span className='i-lucide-panel-top-open' />
            View
          </Link>
        </div>
      </header>
      {stack.prs ? (
        <ol className='p-2'>
          {stack.prs.toReversed().map(pr => (
            <MergedPrRow key={pr.number} pr={pr} query={query} />
          ))}
        </ol>
      ) : (
        <p className='p-4 text-sm text-neutral-500'>Pull requests unavailable</p>
      )}
    </article>
  )
}

function MergedPrRow({
  pr,
  query
}: {
  pr: Pick<PullRequest, 'number' | 'title' | 'url'>
  query: string
}) {
  const match =
    query &&
    (pr.title.toLowerCase().includes(query.toLowerCase()) ||
      String(pr.number) === query.replace(/^#/, ''))

  return (
    <li className='group flex items-stretch gap-1'>
      <span className='flex w-6 shrink-0 flex-col items-center gap-1 pt-2.5'>
        <PrStateIcon pr={MERGED} />
        <span className='w-px flex-1 bg-neutral-500/30 group-last:hidden' />
      </span>
      <a
        href={pr.url}
        target='_blank'
        rel='noreferrer'
        className={`flex min-w-0 flex-1 items-baseline gap-2 rounded-lg px-2 py-2 text-sm hover:bg-neutral-500/10 ${match ? 'bg-neutral-500/10' : ''}`}
      >
        <span className='min-w-0 font-semibold wrap-anywhere'>{pr.title}</span>
        <span className='font-mono text-xs text-neutral-500'>#{pr.number}</span>
      </a>
    </li>
  )
}
