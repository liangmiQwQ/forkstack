import type { PullRequest } from '@forkstack/core/discovery'
import { Link, useForm } from '@void/react'
import { Suspense, use, useEffect, useState } from 'react'
import { fetch } from 'void/client'

import { ConfirmButton } from '../../src/components/confirm-button.tsx'
import { GithubSignInBoundary } from '../../src/components/github-sign-in.tsx'
import {
  PrList,
  PrListSkeleton,
  PrRow,
  Skeleton,
  StackRepo,
  SyncStatus
} from '../../src/components/stack.tsx'
import { UpdateButton } from '../../src/components/update-button.tsx'
import type { ConfirmableUpdate } from '../../src/stack-update.ts'
import type { Props } from './dashboard.server.ts'

type SavedStack = Props['active'][number]

// Marks a GitHub load as finished when no fresh PRs arrived, so skeletons do not stay up.
const NO_FRESH_PRS: PullRequest[] = []

export default function DashboardPage({ active, showOnboarding, cachedPrs, prs }: Props) {
  const updates = useStackUpdates(active)
  const prCount = active.reduce((count, stack) => count + stack.prIds.length, 0)

  return (
    <div className='flex flex-col gap-8'>
      <header className='flex flex-wrap items-end justify-between gap-4'>
        <div className='flex flex-col gap-1'>
          <h1 className='text-2xl font-semibold'>Stacks</h1>
          {(active.length > 0 || showOnboarding) && (
            <p className='text-sm text-neutral-500'>
              {active.length > 0
                ? `${active.length} ${active.length === 1 ? 'stack' : 'stacks'} · ${prCount} pull requests, linked by a forkstack comment on each one`
                : 'Pull requests you link as stacks show up here.'}
            </p>
          )}
        </div>
        {!showOnboarding && (
          <div className='flex flex-wrap items-center gap-x-4 gap-y-2'>
            {active.length > 0 && <SyncStatus data={prs} />}
            <div className='flex items-center gap-2'>
              <Link href='/dashboard/history' className='btn-ghost'>
                <span className='i-lucide-history' />
                History
              </Link>
              <Link href='/stacks/new' className='btn-solid'>
                <span className='i-lucide-layers-plus' />
                Link a stack
              </Link>
            </div>
          </div>
        )}
      </header>

      {active.length === 0 && <EmptyState showOnboarding={showOnboarding} />}
      {active.length > 0 && (
        // The stacks come from the database, so they stay listed with the PRs from the last visit when GitHub rejects the sign-in.
        // `freshPrs={[]}` marks the load as finished, so a stack with no cached PRs does not keep a loading placeholder.
        <GithubSignInBoundary
          data={prs}
          callbackURL='/dashboard'
          fallback={
            // oxlint-disable-next-line react-perf/jsx-no-jsx-as-prop -- the boundary takes its fallback as a prop, and the React Compiler memoizes it.
            <StackCards
              saved={active}
              cachedPrs={cachedPrs}
              freshPrs={NO_FRESH_PRS}
              updates={updates}
            />
          }
        >
          <Suspense
            fallback={
              // oxlint-disable-next-line react-perf/jsx-no-jsx-as-prop -- Suspense takes its fallback as a prop, and the React Compiler memoizes it.
              <StackCards saved={active} cachedPrs={cachedPrs} updates={updates} />
            }
          >
            <FreshStackList saved={active} cachedPrs={cachedPrs} prs={prs} updates={updates} />
          </Suspense>
        </GithubSignInBoundary>
      )}
    </div>
  )
}

// Not a deferred prop: the page only becomes interactive once every deferred prop has arrived, and this check is slow.
// The check runs again when an action changes the saved stacks. If it fails, the page works without Update buttons.
function useStackUpdates(saved: SavedStack[]): ConfirmableUpdate[] | null {
  const [checked, setChecked] = useState<{ saved: SavedStack[]; updates: ConfirmableUpdate[] }>()

  useEffect(() => {
    let current = true
    const check = async () => {
      const updates = await fetch('/dashboard/updates').catch(() => [])
      if (current) {
        setChecked({ saved, updates })
      }
    }
    if (saved.length > 0) {
      void check()
    }
    return () => {
      current = false
    }
  }, [saved])

  return checked?.saved === saved ? checked.updates : null
}

interface StackSources {
  cachedPrs: PullRequest[] | null
  /** PRs fresh from GitHub, or `undefined` while the cache fills the page. */
  freshPrs?: PullRequest[]
  /** The stacks to update, or `null` while they are checked. */
  updates: ConfirmableUpdate[] | null
}

function FreshStackList({
  prs,
  ...props
}: Pick<Props, 'prs'> & StackSources & { saved: SavedStack[] }) {
  return <StackCards {...props} freshPrs={use(prs)} />
}

function StackCards({ saved, ...sources }: StackSources & { saved: SavedStack[] }) {
  return (
    <ul className='flex flex-col gap-4'>
      {saved.map(stack => (
        <li key={stack.id}>
          <StackCard stack={stack} {...sources} />
        </li>
      ))}
    </ul>
  )
}

function StackCard({ stack, cachedPrs, freshPrs, updates }: StackSources & { stack: SavedStack }) {
  const prs = pickPrs(stack.prIds, [cachedPrs, freshPrs])
  if (prs.length === 0 && !freshPrs) {
    return <StackCardSkeleton size={stack.prIds.length} />
  }

  return (
    <article className='card overflow-hidden'>
      <header className='card-header'>
        <StackRepo repo={prs[0] ?? stack.repo} />
        <div className='flex items-center gap-3'>
          <span className='text-xs text-neutral-500'>{prs.length} pull requests</span>
          <UpdateButtons stackId={stack.id} updates={updates} />
          <Link href={`/stacks/${stack.id}`} className='btn-ghost'>
            <span className='i-lucide-panel-top-open' />
            View
          </Link>
          <UnlinkButton stackId={stack.id} />
        </div>
      </header>
      <div className='p-2'>
        {prs.length > 0 ? (
          <PrList baseRef={prs[0].baseRef}>
            {prs.toReversed().map(pr => (
              // A stack needs at least two PRs.
              <RemovablePrRow key={pr.id} pr={pr} removable={prs.length > 2} />
            ))}
          </PrList>
        ) : freshPrs ? (
          <p className='p-2 text-sm text-neutral-500'>Pull requests unavailable</p>
        ) : (
          <PrListSkeleton size={stack.prIds.length} />
        )}
      </div>
    </article>
  )
}

// Shows nothing for a stack that matches GitHub. A stack that split in two on GitHub has an update for each part.
function UpdateButtons({
  stackId,
  updates
}: {
  stackId: string
  updates: ConfirmableUpdate[] | null
}) {
  if (!updates) {
    return <Skeleton className='h-8 w-24' />
  }

  return updates
    .filter(update => update.stackId === stackId)
    .map(update => (
      <UpdateButton key={update.prIds.join(',')} update={update} callbackURL='/dashboard' />
    ))
}

function UnlinkButton({ stackId }: { stackId: string }) {
  const form = useForm('/dashboard?deleteStack', { stackId }, { throwOnError: false })

  return (
    <ConfirmButton
      form={form}
      callbackURL='/dashboard'
      icon='i-lucide-unlink'
      label='Unlink'
      title='Unlink this stack?'
      confirmLabel='Unlink stack'
      pendingLabel='Unlinking'
    >
      forkstack deletes its comments from these pull requests and stops managing them. The pull
      requests, branches, and commits stay as they are, and you can link them again later.
    </ConfirmButton>
  )
}

function RemovablePrRow({ pr, removable }: { pr: PullRequest; removable: boolean }) {
  const form = useForm('/dashboard?removePr', { prId: pr.id }, { throwOnError: false })

  return (
    <PrRow pr={pr} faded={form.pending}>
      {removable && (
        <ConfirmButton
          form={form}
          callbackURL='/dashboard'
          icon='i-lucide-circle-minus'
          label={`Remove #${pr.number} from this stack`}
          iconOnly
          title={`Remove #${pr.number} from this stack?`}
          confirmLabel='Remove'
          pendingLabel='Removing'
        >
          forkstack deletes its comment from this pull request. The pull request stays open on
          GitHub, and the rest of the stack stays linked.
        </ConfirmButton>
      )}
    </PrRow>
  )
}

function EmptyState({ showOnboarding }: Pick<Props, 'showOnboarding'>) {
  return (
    <section className='card flex flex-col items-center gap-3 px-6 py-16 text-center'>
      <span className='i-lucide-layers text-3xl text-neutral-500' />
      <h2 className='font-medium'>{showOnboarding ? 'No stacks yet' : 'No active stacks'}</h2>
      <p className='max-w-sm text-sm text-neutral-500'>
        {showOnboarding
          ? 'Link open pull requests from your forks that build on each other.'
          : 'You can find your merged stacks in History.'}
      </p>
      {showOnboarding && (
        <Link href='/stacks/new' className='btn-solid mt-2'>
          <span className='i-lucide-search' />
          Find stacks
        </Link>
      )}
    </section>
  )
}

// Mirrors the layout of a stack card, so the page does not jump when PRs arrive.
function StackCardSkeleton({ size }: { size: number }) {
  return (
    <div className='card overflow-hidden'>
      <div className='card-header'>
        <Skeleton className='h-5 w-72 max-w-full' />
        <Skeleton className='h-5 w-32' />
      </div>
      <div className='p-2'>
        <PrListSkeleton size={size} />
      </div>
    </div>
  )
}

// Keeps the saved order, and later sources win. PRs missing from every source were deleted on GitHub or are not cached yet.
function pickPrs(ids: string[], sources: (PullRequest[] | null | undefined)[]) {
  const prsById = new Map(sources.flatMap(prs => prs ?? []).map(pr => [pr.id, pr]))
  return ids.map(id => prsById.get(id)).filter(pr => pr !== undefined)
}
