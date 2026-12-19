import { defineHandler, defineHead } from 'void'
import type { InferProps } from 'void'
import { requireAuth } from 'void/auth'

import { listMergedStacks } from '../../../src/merged-stacks.ts'

export type Props = InferProps<typeof loader>

const PAGE_SIZE = 10

export const loader = defineHandler(async c => {
  const user = requireAuth(c, { throwRedirect: '/login' })
  const query = c.req.query('q')?.trim() ?? ''
  const requested = Number(c.req.query('page'))
  const page = requested > 0 && Number.isSafeInteger(requested) ? requested : 1
  const result = await listMergedStacks(user.id, PAGE_SIZE, page, query)
  return { ...result, query, page }
})

export const head = defineHead(() => ({ title: 'Stack history' }))
