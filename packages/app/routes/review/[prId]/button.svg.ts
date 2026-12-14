import * as v from 'valibot'
import { defineHandler } from 'void'

import { renderReviewButton } from '../../../src/button.ts'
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
  try {
    const stackId = await findStackId(params.prId)
    const stack = stackId && (await fetchStackPrs(stackId))
    const pr = stack && stack.find(pr => pr.id === params.prId)
    if (!stack || !pr) {
      return await c.notFound()
    }

    const size = await fetchOwnDiffSize(stack, pr)
    return c.body(renderReviewButton(query.theme, size), 200, {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=300'
    })
  } catch (error) {
    // Keep the review link visible even when GitHub can't provide the count.
    // oxlint-disable-next-line no-console -- record the fallback in the Worker log
    console.error('Failed to load review diff size', error)
    return c.body(renderReviewButton(query.theme), 200, {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=60'
    })
  }
})
