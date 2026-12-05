import { useEffect, useRef, useState } from 'react'

/** True while the element is on (or near) screen — used to pause WebGL when hidden. */
export function useInView(rootMargin = '100px') {
  const ref = useRef(null)
  const [inView, setInView] = useState(true)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [rootMargin])
  return [ref, inView]
}
