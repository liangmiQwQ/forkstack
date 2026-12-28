/** The tutorial's steps in reading order. Each `slug` is a page under `/tutorial`. */
export const TUTORIAL_STEPS = [
  { slug: 'submit', title: 'Submit a stack', icon: 'i-lucide-layers' },
  { slug: 'review', title: 'Review each PR', icon: 'i-octicon-file-diff-16' },
  { slug: 'merge', title: 'Merge in order', icon: 'i-octicon-git-merge-16' },
  { slug: 'signing', title: 'Signed commits', icon: 'i-lucide-key-round' },
  { slug: 'extras', title: 'Extra Tools', icon: 'i-lucide-sparkles' },
  { slug: 'start', title: 'Your first stack', icon: 'i-lucide-terminal' }
] as const

export type TutorialSlug = (typeof TUTORIAL_STEPS)[number]['slug']
