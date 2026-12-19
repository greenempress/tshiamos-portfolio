import { useEffect } from 'react'

/** Exposes the pointer position (-1 to 1) to CSS so surfaces can respond with depth. */
export function usePointerDepth() {
  useEffect(() => {
    const allowsMotion = window.matchMedia?.(
      '(pointer: fine) and (prefers-reduced-motion: no-preference)',
    ).matches
    if (!allowsMotion) return

    const root = document.documentElement
    let frame = 0
    const update = (event: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        root.style.setProperty('--mx', String((event.clientX / window.innerWidth) * 2 - 1))
        root.style.setProperty('--my', String((event.clientY / window.innerHeight) * 2 - 1))
      })
    }

    window.addEventListener('pointermove', update)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', update)
    }
  }, [])
}
