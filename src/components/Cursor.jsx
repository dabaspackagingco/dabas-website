import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsap'

/** Dot + lagging ring. Elements with data-cursor="Label" expand the ring and show the label. */
export default function Cursor() {
  const dot = useRef()
  const ring = useRef()
  const label = useRef()
  const [enabled] = useState(() => typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches)

  useEffect(() => {
    if (!enabled) return
    document.documentElement.classList.add('has-cursor')
    const dx = gsap.quickSetter(dot.current, 'x', 'px')
    const dy = gsap.quickSetter(dot.current, 'y', 'px')
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.12, ease: 'power2' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.12, ease: 'power2' })
    let current = null

    const move = (e) => {
      dx(e.clientX)
      dy(e.clientY)
      rx(e.clientX)
      ry(e.clientY)
      const target = e.target.closest?.('[data-cursor], a, button, input, select, textarea')
      if (target === current) return
      current = target
      const text = target?.getAttribute?.('data-cursor')
      label.current.textContent = text || ''
      gsap.to(ring.current, {
        scale: text ? 2.6 : target ? 1.6 : 1,
        backgroundColor: text ? 'rgba(241,233,220,1)' : 'rgba(241,233,220,0)',
        duration: 0.4,
        ease: 'power3.out',
      })
      gsap.to(dot.current, { scale: text ? 0 : 1, duration: 0.25 })
    }
    const down = () => gsap.to(ring.current, { scale: '-=0.3', duration: 0.15 })
    const up = () => gsap.to(ring.current, { scale: '+=0.3', duration: 0.3 })
    const leave = () => gsap.to([dot.current, ring.current], { autoAlpha: 0, duration: 0.2 })
    const enter = () => gsap.to([dot.current, ring.current], { autoAlpha: 1, duration: 0.2 })

    window.addEventListener('pointermove', move)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    document.addEventListener('pointerleave', leave)
    document.addEventListener('pointerenter', enter)
    return () => {
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      document.removeEventListener('pointerleave', leave)
      document.removeEventListener('pointerenter', enter)
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <>
      <div
        ref={ring}
        className="pointer-events-none fixed left-0 top-0 z-[200] -ml-5 -mt-5 grid h-10 w-10 place-items-center rounded-full border border-cream/70 mix-blend-difference"
      >
        <span ref={label} className="font-mono text-[5px] font-medium uppercase tracking-[0.15em] text-ink" />
      </div>
      <div ref={dot} className="pointer-events-none fixed left-0 top-0 z-[200] -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-cream mix-blend-difference" />
    </>
  )
}
