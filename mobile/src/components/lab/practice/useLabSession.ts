import { fetchLabSession, startLab } from '../../../api/labPractice'
import { type ContentLang, type LabSession } from '../../../shared'
import { useLoad } from '../../data/useLoad'

/** Opens the attempt, then reads the session (a 404 is an unknown experiment). Asked again on `reload`. */
async function openSession(slug: string, lang: ContentLang, signal: AbortSignal): Promise<LabSession> {
  await startLab(slug, signal)
  return fetchLabSession(slug, lang, signal)
}

export function useLabSession(slug: string, lang: ContentLang) {
  return useLoad(`${slug}:${lang}`, (signal) => openSession(slug, lang, signal))
}
