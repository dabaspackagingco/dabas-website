import { useRef, useState } from 'react'
import { gsap, useGSAP } from '../lib/gsap'

export default function Preloader({ onReveal }) {
  const root = useRef()
  const count = useRef()
  const [gone, setGone] = useState(false)

  useGSAP(
    () => {
      const v = { n: 0 }
      gsap
        .timeline({ onComplete: () => setGone(true) })
        .to(v, {
          n: 100,
          duration: 2,
          ease: 'power2.inOut',
          onUpdate: () => (count.current.textContent = String(Math.round(v.n)).padStart(3, '0')),
        })
        .to('.pl-line', { strokeDashoffset: 0, duration: 1.7, ease: 'power2.inOut', stagger: 0.07 }, 0)
        .to('.pl-tape', { scaleX: 1, duration: 0.5, ease: 'power3.inOut' }, 1.5)
        .to('.pl-inner', { yPercent: -30, autoAlpha: 0, duration: 0.6, ease: 'power3.in' }, '+=0.1')
        .call(onReveal, [], '-=0.15')
        .to(root.current, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.1, ease: 'expo.inOut' }, '<')
    },
    { scope: root },
  )

  if (gone) return null
  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] grid place-items-center bg-ink text-cream"
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
    >
      <div className="pl-inner flex flex-col items-center gap-8">
        <svg viewBox="0 0 200 190" className="w-40 md:w-52 overflow-visible" fill="none" strokeLinejoin="round" strokeLinecap="round">
          {[
            'M100 40 170 75 100 110 30 75Z',
            'M30 75V145L100 180V110',
            'M170 75V145L100 180',
          ].map((d) => (
            <path key={d} className="pl-line" d={d} pathLength="1" stroke="#c58a4a" strokeWidth="2.5" strokeDasharray="1" strokeDashoffset="1" />
          ))}
          <path className="pl-tape origin-[65px_57px] scale-x-0" d="M65 57.5 135 92.5" stroke="#f1e9dc" strokeWidth="9" />
        </svg>
        <div className="flex items-baseline gap-3 font-mono text-xs uppercase tracking-[0.12em] text-cream/75">
          <span>Loading</span>
          <span ref={count} className="text-cream text-sm">000</span>
        </div>
      </div>
    </div>
  )
}
