import { useEffect, useRef } from 'react'
import { sectionProgress } from '../lib/teardown.js'

/**
 * Calls `onProgress` (0 to 1) as the page scrolls through the section in `ref`, whose
 * first child stays pinned. At most once per frame.
 */
export function useScrollProgress(ref, onProgress, enabled = true) {
  const callback = useRef(onProgress)
  callback.current = onProgress

  useEffect(() => {
    if (!enabled) return undefined
    let frame = 0
    const measure = () => {
      frame = 0
      const section = ref.current
      const { top, height } = section.getBoundingClientRect()
      callback.current(sectionProgress(top, height, section.firstElementChild.offsetHeight))
    }
    const schedule = () => {
      frame ||= requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [ref, enabled])
}
