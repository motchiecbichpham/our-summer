import { useRouter, type Href } from 'expo-router'
import { useCallback } from 'react'

/** Back to the previous screen, whichever it is; `fallback` only when nothing is behind this one. */
export function useGoBack(fallback: string) {
  const router = useRouter()
  return useCallback(() => {
    if (router.canGoBack()) router.back()
    else router.replace(fallback as Href)
  }, [router, fallback])
}
