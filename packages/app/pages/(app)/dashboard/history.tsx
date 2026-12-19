import { Link, useRouter } from '@void/react'
import { useEffect, useRef } from 'react'

import { ArchiveDate, PrStateIcon, StackRepo } from '../../../src/components/stack.tsx'
import type { Props } from './history.server.ts'

type Stack = Props['stacks'][number]
type MergedPr = NonNullable<Stack['prs']>[number]
const MERGED = { state: 'MERGED', isDraft: false } as const

export default function HistoryPage({ stacks, query, page, previous, next, incomplete }: Props) {
  return (
    <div className='flex flex-col gap-5'>
      <Link href='/dashboard' className='nav-link -ml-2.5 self-start'>
        <span className='i-lucide-arrow-left' />
        Stacks
      </Link>
      <header className='flex flex-wrap items-center justify-between gap-4'>
        <h1 className='text-2xl font-semibold'>Stack history</h1>
        <Search query={query} />
      </header>
      {incomplete && (
        <p role='alert' className='text-sm text-neutral-500'>
          Some older pull requests are unavailable. Results may be incomplete.
        </p>
      )}
      <div aria-live='polite'>
        {stacks.length === 0 && <EmptyHistory query={query} page={page} />}
        <ul className='flex flex-col gap-4'>
          {stacks.map((stack, index) => (
            <li key={stack.id} className='group/month'>
              {stack.month !== stacks[index - 1]?.month && (
                <h2 className='mb-3 mt-4 text-sm font-medium text-neutral-500 group-first/month:mt-0'>
                  {stack.month}
                </h2>
              )}
              <HistoryCard stack={stack} query={query} />
            </li>
          ))}
        </ul>
      </div>
      {(previous ?? next) && (
        <nav aria-label='Merged stacks pages' className='flex items-center justify-center gap-4'>
          {previous && (
            <Link href='/dashboard/history' data={previous} className='btn-outline'>
              <span className='i-lucide-chevron-left' />
              Previous
            </Link>
          )}
          <span className='text-sm text-neutral-500'>Page {page}</span>
          {next && (
            <Link href='/dashboard/history' data={next} className='btn-outline'>
              Next
              <span className='i-lucide-chevron-right' />
            </Link>
          )}
        </nav>
      )}
    </div>
  )
}

function EmptyHistory({ query, page }: Pick<Props, 'query' | 'page'>) {
  if (query || page > 1) {
    return (
      <p className='py-12 text-center text-sm text-neutral-500'>
        {query ? 'No matching stacks.' : 'No merged stacks on this page.'}
      </p>
    )
  }
  return (
    <section className='card flex flex-col items-center gap-3 px-6 py-16 text-center'>
      <span className='i-lucide-history text-3xl text-neutral-500' />
      <h2 className='font-medium'>No merged stacks yet</h2>
      <p className='text-sm text-neutral-500'>
        A stack appears here once all its pull requests have merged.
      </p>
    </section>
  )
}

function Search({ query }: Pick<Props, 'query'>) {
  const router = useRouter()
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <form
      role='search'
      className='input w-full sm:w-80'
      onSubmit={event => {
        event.preventDefault()
        clearTimeout(timer.current)
        const value = new FormData(event.currentTarget).get('q')
        const q = typeof value === 'string' ? value.trim() : ''
        void router.visit(
          { pathname: '/dashboard/history', query: q ? { q } : {} },
          { replace: true, preserveScroll: true }
        )
      }}
    >
      <span className='i-lucide-search shrink-0 text-neutral-500' />
      <input
        type='search'
        name='q'
        aria-label='Search merged stacks'
        className='min-w-0 flex-1 bg-transparent text-sm outline-none'
        placeholder='Repository, PR title or #123'
        defaultValue={query}
        onChange={event => {
          const form = event.currentTarget.form!
          clearTimeout(timer.current)
          timer.current = setTimeout(() => form.requestSubmit(), 250)
        }}
      />
    </form>
  )
}

function HistoryCard({ stack, query }: { stack: Stack; query: string }) {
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

function MergedPrRow({ pr, query }: { pr: MergedPr; query: string }) {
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
