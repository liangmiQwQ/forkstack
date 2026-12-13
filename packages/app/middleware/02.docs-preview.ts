import pages from '@void/md/pages'
import { defineMiddleware } from 'void'

import { socialPreview } from '../src/social-preview.ts'

export default defineMiddleware(async (c, next) => {
  if (!c.req.path.startsWith('/docs')) {
    return next()
  }

  const path = c.req.path.replace(/\/$/, '')
  const page = pages.find(page => page.path === path)
  if (page && typeof page.frontmatter.description === 'string') {
    const title = page.title.includes('forkstack') ? page.title : `${page.title} · forkstack`
    c.set('headDefaults', { meta: socialPreview(path, title, page.frontmatter.description) })
  }
  await next()
})
