/** The `next` redirect target, kept only when it stays on this site; otherwise `fallback`. */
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
