import { ApiRequestError } from '../../../api/client'
import { fetchAiLesson, fetchAiSession, startAiLesson } from '../../../api/aiBasics'
import { type AiSession, type ContentLang } from '../../../shared'
import { useLoad } from '../../data/useLoad'

const NOT_FOUND = 404

export type SessionLoad = { kind: 'session'; session: AiSession } | { kind: 'comingSoon' }

/** Opens the attempt, then reads the session; a lesson without an activity has none, so it is "Coming soon" (BR-5). */
async function openSession(slug: string, lang: ContentLang, signal: AbortSignal): Promise<SessionLoad> {
  try {
    await startAiLesson(slug, signal)
    return { kind: 'session', session: await fetchAiSession(slug, lang, signal) }
  } catch (err) {
    if (!(err instanceof ApiRequestError) || err.status !== NOT_FOUND) throw err
    // Throws the lesson's own 404 when it doesn't exist at all.
    await fetchAiLesson(slug, lang, signal)
    return { kind: 'comingSoon' }
  }
}

/** The play screen's session, asked again on `reload` (after a What if, or Try again). */
export function useAiSession(slug: string, lang: ContentLang) {
  return useLoad(`${slug}:${lang}`, (signal) => openSession(slug, lang, signal))
}
