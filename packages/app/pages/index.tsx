import { Link } from '@void/react'
import { useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'

import { MergeExample, ReviewExample, StackDiagram } from '../src/components/stack-example.tsx'
import { GitHubIcon } from '../src/icons/github.tsx'

const REPO_URL = 'https://github.com/liangmiQwQ/forkstack'
const INSTALL_COMMAND = 'gh extension install liangmiQwQ/gh-forkstack'

export default function IndexPage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <ReviewSection />
        <MergeSection />
        <SetupSection />
      </main>
      <Footer />
    </>
  )
}

function subscribeToScroll(onScroll: () => void) {
  window.addEventListener('scroll', onScroll, { passive: true })
  return () => window.removeEventListener('scroll', onScroll)
}

function Header() {
  const scrolled = useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > 0,
    () => false
  )

  return (
    <header
      className={`sticky top-0 z-10 h-16 border-b bg-white dark:bg-neutral-950 ${scrolled ? 'border-neutral-500/15' : 'border-transparent'}`}
    >
      <nav className='mx-auto flex h-full max-w-6xl items-center gap-4 px-5 text-sm font-medium sm:gap-7 sm:px-8'>
        <Link
          href='/'
          className='mr-auto flex items-center gap-2 text-lg font-semibold tracking-tight'
        >
          <span className='i-lucide-layers text-xl' />
          forkstack
        </Link>
        <Link href='/docs/why' className='hidden hover:underline hover:underline-offset-4 sm:block'>
          Why forkstack
        </Link>
        <Link href='/docs' className='hover:underline hover:underline-offset-4'>
          Docs
        </Link>
        <a
          href={REPO_URL}
          className='flex items-center gap-2 hover:underline hover:underline-offset-4'
          aria-label='forkstack on GitHub'
        >
          <span className='flex text-[1.125rem]'>
            <GitHubIcon />
          </span>
          <span className='hidden sm:inline'>GitHub</span>
        </a>
        <Link href='/login' className='btn-outline whitespace-nowrap'>
          Sign in
        </Link>
      </nav>
    </header>
  )
}

function Hero() {
  return (
    <section className='flex min-h-[calc(100dvh-4rem)] flex-col justify-center py-4 sm:pb-8'>
      <div className='mx-auto flex max-w-4xl flex-col items-center px-5 text-center'>
        <h1 className='text-[clamp(1.875rem,9vmin,4.75rem)] leading-[1.04] font-semibold tracking-[-0.042em] text-balance'>
          Stacked pull requests
          <br /> from your fork.
        </h1>
        <p className='mt-5 max-w-[36rem] text-base leading-relaxed text-balance text-neutral-600 max-[23rem]:text-sm sm:text-lg dark:text-neutral-400'>
          Turn a stack of branches into linked GitHub PRs. Each PR gets its own diff, and forkstack
          rebases the rest after every merge.
        </p>
        <div className='mt-7 flex gap-2 max-[23rem]:mt-4 sm:gap-3'>
          <Link href='/login' className='btn-solid py-3 sm:px-5 sm:text-base'>
            Get started
            <span className='i-lucide-arrow-right' />
          </Link>
          <Link href='/docs' className='btn-outline py-3 sm:px-5 sm:text-base'>
            <span className='i-lucide-book-open' />
            Read the docs
          </Link>
        </div>
      </div>
      <StackDiagram />
    </section>
  )
}

function FeatureSection({ children }: { children: ReactNode }) {
  return (
    <section className='border-t border-neutral-500/15'>
      <div className='mx-auto grid max-w-6xl items-center gap-9 px-5 py-16 sm:px-8 md:grid-cols-2 md:gap-12 lg:gap-24 lg:py-24'>
        {children}
      </div>
    </section>
  )
}

const HEADING =
  'text-[2rem] leading-[1.12] font-semibold tracking-[-0.035em] text-balance lg:text-[2.5rem]'
const DESCRIPTION =
  'mt-4 leading-relaxed text-pretty text-neutral-600 lg:text-lg dark:text-neutral-400'
const GUIDE_LINK =
  'mt-5 flex w-fit items-center gap-1 font-medium hover:underline hover:underline-offset-4'

function ReviewSection() {
  return (
    <FeatureSection>
      <div>
        <h2 className={HEADING}>Review one PR at a time.</h2>
        <p className={DESCRIPTION}>
          GitHub compares all three PRs with <code className='font-mono text-[0.9em]'>main</code>,
          so the diff for #186 includes the parser changes too. forkstack adds a comment to each PR
          with the merge order and a link to just that PR’s changes.
        </p>
        <Link href='/docs/why' className={GUIDE_LINK}>
          Why forkstack
          <span className='i-lucide-chevron-right' />
        </Link>
      </div>
      <ReviewExample />
    </FeatureSection>
  )
}

function MergeSection() {
  return (
    <FeatureSection>
      <div className='md:order-last'>
        <h2 className={HEADING}>Merge from the bottom.</h2>
        <p className={DESCRIPTION}>
          Check reviews and CI for the whole stack, then merge the bottom PR on GitHub using any
          merge method. forkstack rebases the rest onto{' '}
          <code className='font-mono text-[0.9em]'>main</code> even when the contributor is offline.
        </p>
        <p className={DESCRIPTION}>
          You can review and merge without installing forkstack or giving it write access to your
          repository.
        </p>
        <Link href='/docs/maintainers' className={GUIDE_LINK}>
          Guide for maintainers
          <span className='i-lucide-chevron-right' />
        </Link>
      </div>
      <MergeExample />
    </FeatureSection>
  )
}

function SetupSection() {
  return (
    <FeatureSection>
      <div>
        <h2 className={HEADING}>Start your first stack.</h2>
        <p className={DESCRIPTION}>
          Build each branch on top of the last with Git. One command pushes the branches to your
          fork, opens the upstream PRs and links them. forkstack is free and open source.
        </p>
        <div className='mt-6 flex flex-wrap items-center gap-2 sm:gap-3'>
          <Link href='/login' className='btn-solid py-2.5 sm:px-4'>
            Get started
            <span className='i-lucide-arrow-right' />
          </Link>
          <Link href='/docs/contributing' className='btn-outline py-2.5 sm:px-4'>
            <span className='i-lucide-book-open' />
            Contributor guide
          </Link>
        </div>
      </div>
      <div className='card flex min-w-0 flex-col gap-5 bg-neutral-950 p-5 font-mono text-[0.8125rem] text-neutral-100 sm:p-6 sm:text-sm'>
        <Command label='Install with GitHub CLI' command={INSTALL_COMMAND} />
        <Command label='Sign in once' command='gh forkstack login' />
        <Command label='Submit your stack' command='gh forkstack submit' />
      </div>
    </FeatureSection>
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

function Footer() {
  return (
    <footer className='border-t border-neutral-500/15'>
      <div className='mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-4 px-5 py-8 text-sm text-neutral-600 sm:px-8 dark:text-neutral-400'>
        <span className='mr-auto flex w-full items-center gap-2 sm:w-auto'>
          <span className='i-lucide-layers text-base' />
          MIT License © Liang and contributors
        </span>
        <Link href='/docs/why' className='hover:underline'>
          Why forkstack
        </Link>
        <a href={REPO_URL} className='hover:underline'>
          GitHub
        </a>
        <a
          href='https://github.com/sponsors/liangmiQwQ'
          className='flex items-center gap-1.5 hover:underline'
        >
          <span className='i-lucide-heart' />
          Sponsor
        </a>
      </div>
    </footer>
  )
}
