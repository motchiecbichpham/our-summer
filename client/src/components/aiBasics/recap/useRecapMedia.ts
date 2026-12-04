import { useEffect, useState } from 'react'
import { fetchRecapAudio, fetchRecapCaptions } from '../../../api/aiBasics'
import { type AiRecap } from '../../../api/types'
import { parseVtt, type RecapCaption } from './recapPlayer'

export type RecapMedia =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; audioSrc: string; captions: RecapCaption[] }

type Loaded = { key: string; media: RecapMedia }

/**
 * Loads a recap's narration and captions (spec 4, "Loading" and "Media error"). The audio is fetched whole into an
 * object URL, so seeking works and a failed load shows the error state instead of a silent player.
 */
export function useRecapMedia(recap: AiRecap): RecapMedia {
  const key = `${recap.audioUrl} ${recap.captionsUrl}`
  const [loaded, setLoaded] = useState<Loaded | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    let url: string | null = null
    Promise.all([fetchRecapAudio(recap.audioUrl, controller.signal), fetchRecapCaptions(recap.captionsUrl, controller.signal)])
      .then(([audio, vtt]) => {
        if (controller.signal.aborted) return
        url = URL.createObjectURL(audio)
        setLoaded({ key, media: { status: 'ready', audioSrc: url, captions: parseVtt(vtt) } })
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        console.error('Could not load the recap', err)
        setLoaded({ key, media: { status: 'error' } })
      })
    return () => {
      controller.abort()
      if (url) URL.revokeObjectURL(url)
    }
  }, [key, recap.audioUrl, recap.captionsUrl])

  return loaded?.key === key ? loaded.media : { status: 'loading' }
}
