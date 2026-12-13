const IMAGE = '/social-preview.png'
const IMAGE_ALT =
  'forkstack links three branches in a fork to three stacked pull requests in the upstream repository.'

export function socialPreview(path: string, title: string, description: string) {
  return [
    { property: 'og:type', content: 'website' },
    { property: 'og:site_name', content: 'forkstack' },
    { property: 'og:url', content: `https://forkstack.dev${path}` },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:image', content: IMAGE },
    { property: 'og:image:type', content: 'image/png' },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { property: 'og:image:alt', content: IMAGE_ALT },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: IMAGE },
    { name: 'twitter:image:alt', content: IMAGE_ALT }
  ]
}
