import { HTTPException } from 'hono/http-exception'
import { defineHandler, defineHead } from 'void'
import type { InferProps } from 'void'
import type { PageParams } from 'void/routes'

import { socialPreview } from '../../../src/social-preview.ts'
import { TUTORIAL_STEPS } from '../../../src/tutorial.ts'

export type Props = InferProps<typeof loader>

const DESCRIPTION = 'Learn forkstack with a sample stack, from the first branch to the last merge.'

// Public, so people can try forkstack before they sign in.
export const loader = defineHandler(c => {
  const { step } = c.req.param() as PageParams<'/tutorial/[step]'>
  const index = TUTORIAL_STEPS.findIndex(({ slug }) => slug === step)
  if (index === -1) {
    throw new HTTPException(404, { message: 'This tutorial step does not exist.' })
  }
  return { index }
})

export const head = defineHead<Props>((_c, { index }) => {
  const { slug, title } = TUTORIAL_STEPS[index]
  return {
    title: `${title} · Tutorial`,
    meta: [
      { name: 'description', content: DESCRIPTION },
      ...socialPreview(`/tutorial/${slug}`, `${title} · forkstack tutorial`, DESCRIPTION)
    ]
  }
})
