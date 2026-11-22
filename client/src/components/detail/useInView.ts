import { useEffect, useRef, useState } from 'react'

export function useInView<T extends Element>(deps: unknown) {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))
    observer.observe(el)
    return () => observer.disconnect()
  }, [deps])
  return { ref, inView }
}
