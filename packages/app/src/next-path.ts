// After OAuth the home page knows which account is resuming setup.
const DEFAULT_NEXT = '/'

// Only a path on this site, so a crafted link can't send users elsewhere after they sign in.
export function readNext(next: string | undefined, requestUrl: string) {
  const requested = new URL(next ?? DEFAULT_NEXT, requestUrl)
  return requested.origin === new URL(requestUrl).origin
    ? `${requested.pathname}${requested.search}`
    : DEFAULT_NEXT
}

/** Where a new account goes after its first sign-in. Someone who came for a certain page, such as to authorize the CLI, still gets it. */
export function readNewUserNext(next: string) {
  return next === DEFAULT_NEXT ? '/onboarding/cli' : next
}
