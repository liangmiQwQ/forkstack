import { Hono } from 'hono'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vite-plus/test'
import type { CloudContext } from 'void'

import { loader } from '../pages/(app)/tutorial/[step].server.ts'
import type { Props } from '../pages/(app)/tutorial/[step].server.ts'
import TutorialStepPage from '../pages/(app)/tutorial/[step].tsx'

vi.mock('@void/react', () => ({
  Link: ({
    children,
    href,
    className
  }: {
    children: ReactNode
    href: string
    className: string
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  )
}))

const app = new Hono().get('/tutorial/:step', async c => {
  const props = (await loader(c as unknown as CloudContext)) as Props
  return c.html(renderToStaticMarkup(<TutorialStepPage {...props} />))
})

// The main button of each step opens the next one.
const NEXT_LINK = /<a href="([^"]+)" class="btn-solid">/

it('leads from the first step to signing keys, Extras and linking a stack', async () => {
  const visited: string[] = []
  const pages: string[] = []
  let path: string | undefined = '/tutorial/submit'
  while (path && !visited.includes(path)) {
    visited.push(path)
    const html: string = await (await app.request(path)).text()
    pages.push(html)
    path = NEXT_LINK.exec(html)?.[1]
  }

  expect(path).toBeUndefined()
  const tutorial = pages.join('')
  expect(tutorial).toContain('href="/settings/signing"')
  expect(tutorial).toContain('href="/settings/extras"')
  expect(pages.at(-1)).toContain('href="/stacks/new"')
})

it('answers 404 for a step that does not exist', async () => {
  expect((await app.request('/tutorial/unknown')).status).toBe(404)
})
