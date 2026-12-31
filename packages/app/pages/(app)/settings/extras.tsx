import { Link } from '@void/react'

import { ForkExtras } from '../../../src/components/fork-extras.tsx'
import type { Props } from './extras.server.ts'

export default function ExtrasSettingsPage(props: Props) {
  return (
    <section className='card flex flex-col gap-4 p-5'>
      <header className='flex flex-col gap-1'>
        <h2 className='font-medium'>After a PR merges</h2>
        <p className='text-sm text-neutral-500'>
          Clean up merged branches and keep your fork in sync with upstream.{' '}
          <Link
            href='/docs/extras'
            className='whitespace-nowrap text-current underline underline-offset-4'
          >
            How it works
          </Link>
        </p>
      </header>
      <ForkExtras {...props} callbackURL='/settings/extras' />
    </section>
  )
}
