import { type CaseStudySummary, type Paginated } from './types'

type FetchCaseStudiesOptions = {
  page: number
  pageSize: number
  signal?: AbortSignal
}

/** Loads one page of published case studies. Throws with the server's message on failure. */
export async function fetchCaseStudies({
  page,
  pageSize,
  signal,
}: FetchCaseStudiesOptions): Promise<Paginated<CaseStudySummary>> {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) })
  const res = await fetch(`/api/case-studies?${params}`, { signal })

  if (!res.ok) {
    let message = `Request failed (${res.status})`
    try {
      const body = (await res.json()) as { error?: unknown }
      if (typeof body.error === 'string') message = body.error
    } catch {
      // body wasn't JSON
    }
    throw new Error(message)
  }

  return (await res.json()) as Paginated<CaseStudySummary>
}
