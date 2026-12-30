import { HTTPException } from 'hono/http-exception'
import * as v from 'valibot'
import { defineHandler } from 'void'
import type { CloudContext } from 'void'
import { requireAuth } from 'void/auth'

import { getGithubToken } from './account.ts'
import { fetchCommitEmails } from './commit-emails.ts'
import { withGithubSignIn } from './github-sign-in.ts'
import { createSigningKey } from './signing-key.ts'

/** The `create` action of the pages with a `CreateKey` form. */
export const createSigningKeyAction = defineHandler.withValidator({
  body: v.object({ email: v.string() })
})(async (c, { body }) => {
  const user = requireAuth(c)
  if (!(await readCommitEmails(c, user.id)).includes(body.email)) {
    throw new HTTPException(400, {
      message: 'Pick an email that is verified on your GitHub account.'
    })
  }
  // GitHub matches only the email. The name is what the commit shows as its committer.
  await createSigningKey(user.id, {
    // The display name is often blank.
    name: user.name || (user.login ?? body.email),
    email: body.email
  })
})

export async function readCommitEmails(c: CloudContext, userId: string) {
  return withGithubSignIn(fetchCommitEmails(await getGithubToken(c, userId)))
}
