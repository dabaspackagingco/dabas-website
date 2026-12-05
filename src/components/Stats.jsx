import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { STATS } from '../data/site'

export default function Stats() {
  const root = useRef()
  useGSAP(
    () => {
      gsap.utils.toArray('.st-num').forEach((el) => {
        const v = { n: 0 }
        gsap.to(v, {
          n: Number(el.dataset.value),
          duration: 2.2,
          ease: 'power3.out',
          onUpdate: () => (el.textContent = Math.round(v.n).toLocaleString('en-IN')),
          scrollTrigger: { trigger: el, start: 'top 85%' },
        })
      })
    },
    { scope: root },
  )
  return (
    <section ref={root} className="bg-ink px-6 md:px-12 py-[14vh]">
      <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-l border-cream/10">
        {STATS.map((s) => (
          <div key={s.label} className="border-b border-r border-cream/10 p-6 md:p-10" data-reveal>
            <p className="text-[clamp(3rem,7vw,6.5rem)] font-display font-normal leading-none tracking-[-0.015em]">
              <span className="st-num" data-value={s.value}>0</span>
              {s.suffix && <span className="text-kraft-light">{s.suffix}</span>}
            </p>
            <p className="mt-4 font-mono text-[13px] uppercase tracking-[0.12em] text-cream/80">{s.label}</p>
            {s.detail && <p className="mt-2 font-display text-lg md:text-xl leading-snug text-kraft-light">{s.detail}</p>}
          </div>
        ))}
      </div>
    </section>
  )
}
