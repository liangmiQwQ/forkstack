import * as v from 'valibot'
import { defineHandler } from 'void'

import { renderDiffSize } from '../../../src/diff-size.ts'
import { fetchOwnDiffSize, fetchStackPrs } from '../../../src/stack-status.ts'
import { findStackId } from '../../../src/stack.ts'

const PARAMS = v.object({ prId: v.string() })
const QUERY = v.object({
  theme: v.optional(v.picklist(['light', 'dark']), 'light')
})

// The size changes with every push, so GitHub's image proxy may only keep it for a few minutes.
export const GET = defineHandler.withValidator({ params: PARAMS, query: QUERY })(async (
  c,
  { params, query }
) => {
  const stackId = await findStackId(params.prId)
  const stack = stackId && (await fetchStackPrs(stackId))
  const pr = stack && stack.find(pr => pr.id === params.prId)
  if (!stack || !pr) {
    return c.notFound()
  }

  return c.body(renderDiffSize(await fetchOwnDiffSize(stack, pr), query.theme), 200, {
    'Content-Type': 'image/svg+xml',
    'Cache-Control': 'public, max-age=300'
  })
})
