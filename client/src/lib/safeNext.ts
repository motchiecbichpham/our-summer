/**
 * Returns `next` if it is a path inside this app, otherwise `fallback`.
 * Blocks other sites: "//evil.com", "https://…", "/\evil.com" and anything not starting with "/".
 */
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

/** The practice page of a case. */
export const practicePath = (slug: string) => `/case-studies/${slug}/practice`

/** The practice page on its "Start again?" screen, for **Practice again**. */
export const practiceAgainPath = (slug: string) => `${practicePath(slug)}?again=1`

/** The guide page of a case's mission. */
export const guidePath = (slug: string) => `/case-studies/${slug}/guide`

/** `/sign-in?next=…` for a path inside the app. */
export const signInPath = (next: string) => `/sign-in?${new URLSearchParams({ next })}`

/** The case slug when `next` is a practice page, so the sign-in page can link back to the case. */
export function caseSlugFromPracticePath(path: string): string | null {
  const match = /^\/case-studies\/([a-z0-9]+(?:-[a-z0-9]+)*)\/practice$/.exec(path)
  return match ? match[1] : null
}
