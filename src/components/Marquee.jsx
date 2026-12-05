import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { getLenis } from '../lib/lenis'
import { INDUSTRIES } from '../data/site'
import Logo from './Logo'

function Row({ items, outline }) {
  const content = (
    <div className="flex shrink-0 items-center">
      {items.map((t) => (
        <span key={t} className="flex items-center">
          <span className={`px-[3vw] ${outline ? 'text-kraft-light' : 'text-cream'}`}>{t}</span>
          <Logo className="mq-icon h-[3.4vw] w-[3.4vw] text-kraft" />
        </span>
      ))}
    </div>
  )
  return (
    <div className="mq-row flex w-max will-change-transform">
      {content}
      {content}
    </div>
  )
}

/** Two infinite rows that speed up and skew with scroll velocity. */
export default function Marquee() {
  const root = useRef()
  useGSAP(
    () => {
      const rows = gsap.utils.toArray('.mq-row')
      const tweens = rows.map((r, i) =>
        i % 2
          ? gsap.fromTo(r, { xPercent: -50 }, { xPercent: 0, duration: 38, ease: 'none', repeat: -1 })
          : gsap.to(r, { xPercent: -50, duration: 32, ease: 'none', repeat: -1 }),
      )
      const spin = gsap.to('.mq-icon', { rotate: 360, duration: 8, ease: 'none', repeat: -1 })
      const skew = gsap.quickTo('.mq-skew', 'skewX', { duration: 0.25, ease: 'power2' })
      const tick = () => {
        const v = getLenis()?.velocity ?? 0
        const boost = 1 + Math.min(Math.abs(v) * 0.06, 5)
        tweens.forEach((t) => t.timeScale(boost))
        spin.timeScale(boost)
        skew(gsap.utils.clamp(-10, 10, -v * 0.35))
      }
      gsap.ticker.add(tick)
      return () => gsap.ticker.remove(tick)
    },
    { scope: root },
  )

  return (
    <section ref={root} aria-label="Industries we serve" className="relative overflow-hidden bg-ink py-[8vh] border-y border-cream/10">
      <p className="mb-8 px-6 md:px-12 font-mono text-[12px] uppercase tracking-[0.12em] text-cream/70">Industries we supply</p>
      <div className="mq-skew flex flex-col gap-2 font-display font-normal uppercase leading-none tracking-tight text-[8vw] md:text-[6vw]">
        <Row items={INDUSTRIES[0]} />
        <Row items={INDUSTRIES[1]} outline />
      </div>
    </section>
  )
}
