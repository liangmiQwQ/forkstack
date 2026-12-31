import { HTTPException } from 'hono/http-exception'
import * as v from 'valibot'
import { defineHandler } from 'void'

import { takeApprovedLogin } from '../../../../src/cli-login.ts'

const PARAMS = v.object({ id: v.string() })

const BODY = v.object({ secret: v.string() })

// The CLI asks until the user approves on the web. It gets 202 until then, and the token once after.
export const POST = defineHandler.withValidator({ params: PARAMS, body: BODY })(async (
  c,
  { params, body }
) => {
  const token = await takeApprovedLogin(params.id, body.secret)
  if (token === undefined) {
    throw new HTTPException(404, { message: 'This sign-in expired, or it was used already.' })
  }
  if (token === null) {
    return c.body(null, 202)
  }

  return { token }
})
