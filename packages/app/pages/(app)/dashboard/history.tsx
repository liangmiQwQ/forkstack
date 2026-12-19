import { Link, useRouter } from '@void/react'
import { useEffect, useMemo, useRef } from 'react'

import { MergedList } from '../../../src/components/merged-list.tsx'
import type { Props } from './history.server.ts'

export default function HistoryPage({ stacks, query, page, hasNext, incomplete }: Props) {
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
        {stacks.length > 0 ? (
          <MergedList stacks={stacks} query={query} />
        ) : page === 1 && !query ? (
          <section className='card flex flex-col items-center gap-3 px-6 py-16 text-center'>
            <span className='i-lucide-history text-3xl text-neutral-500' />
            <h2 className='font-medium'>No merged stacks yet</h2>
            <p className='text-sm text-neutral-500'>
              A stack appears here once all its pull requests have merged.
            </p>
          </section>
        ) : (
          <p className='py-12 text-center text-sm text-neutral-500'>
            {query ? 'No matching stacks.' : 'No merged stacks on this page.'}
          </p>
        )}
      </div>
      {(page > 1 || hasNext) && (
        <nav aria-label='Merged stacks pages' className='flex items-center justify-center gap-4'>
          {page > 1 && <PageLink query={query} page={page - 1} direction='Previous' />}
          <span className='text-sm text-neutral-500'>Page {page}</span>
          {hasNext && <PageLink query={query} page={page + 1} direction='Next' />}
        </nav>
      )}
    </div>
  )
}

function PageLink({
  query,
  page,
  direction
}: {
  query: string
  page: number
  direction: 'Previous' | 'Next'
}) {
  const data = useMemo(() => (query ? { q: query, page } : { page }), [query, page])
  return (
    <Link href='/dashboard/history' data={data} className='btn-outline'>
      {direction === 'Previous' && <span className='i-lucide-chevron-left' />}
      {direction}
      {direction === 'Next' && <span className='i-lucide-chevron-right' />}
    </Link>
  )
}

function Search({ query }: { query: string }) {
  const router = useRouter()
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  function search(value: string) {
    clearTimeout(timer.current)
    const q = value.trim()
    void router.visit(
      { pathname: '/dashboard/history', query: q ? { q } : {} },
      { replace: true, preserveScroll: true }
    )
  }

  return (
    <form
      role='search'
      action='/dashboard/history'
      method='get'
      className='input w-full sm:w-80'
      onSubmit={event => {
        event.preventDefault()
        const value = new FormData(event.currentTarget).get('q')
        if (typeof value === 'string') {
          search(value)
        }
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
          const value = event.currentTarget.value
          clearTimeout(timer.current)
          timer.current = setTimeout(() => search(value), 250)
        }}
      />
    </form>
  )
}
