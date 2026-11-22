export function safeNext(next: string | null | undefined, fallback = '/'): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return fallback
  try {
    const url = new URL(next, 'https://our-summer.invalid')
    if (url.origin !== 'https://our-summer.invalid') return fallback
    return url.pathname + url.search + url.hash
  } catch {
    return fallback
  }
}

export const practicePath = (slug: string) => `/case-studies/${slug}/practice`

export const practiceAgainPath = (slug: string) => `${practicePath(slug)}?again=1`

export const guidePath = (slug: string) => `/case-studies/${slug}/guide`

export const experimentPath = (slug: string) => `/chemistry-lab/${slug}`

export const labPracticePath = (slug: string) => `${experimentPath(slug)}/practice`

export const signInPath = (next: string) => `/sign-in?${new URLSearchParams({ next })}`

export function caseSlugFromPracticePath(path: string): string | null {
  const match = /^\/case-studies\/([a-z0-9]+(?:-[a-z0-9]+)*)\/practice$/.exec(path)
  return match ? match[1] : null
}

export function experimentSlugFromPracticePath(path: string): string | null {
  const match = /^\/chemistry-lab\/([a-z0-9]+(?:-[a-z0-9]+)*)\/practice$/.exec(path)
  return match ? match[1] : null
}
