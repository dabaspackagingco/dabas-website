import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { SITE } from '../data/site'

const TEXT = `${SITE.since ? `Since ${SITE.since}, we have been manufacturing` : 'We manufacture'} corrugated boxes in ${SITE.location.split(',')[0]}. Manufacturers, traders and online sellers rely on us for 3, 5 and 7 ply boxes, made to size and printed with their brand. Every box is produced in our own factory with no middlemen, so we offer *highly *competitive *prices without compromising on strength or quality.`

const PILLARS = [
  ['Factory-direct prices', 'You buy straight from the manufacturer, with no traders or agents in between. That keeps our rates well placed against the market.'],
  ['Any size', 'Tell us the inside length, width and height of your product. We make the box to fit it.'],
  ['Printing', 'Single colour, double colour or multicolour printing of your logo, product details and handling marks.'],
  ['Tested in-house', 'Every batch is tested in our own facility for bursting strength, GSM and moisture before it is dispatched.'],
]

export default function About() {
  const root = useRef()
  useGSAP(
    () => {
      gsap.fromTo(
        '.ab-word',
        { opacity: 0.28 },
        {
          opacity: 1,
          stagger: 0.05,
          ease: 'none',
          scrollTrigger: { trigger: '.ab-text', start: 'top 78%', end: 'bottom 50%', scrub: true },
        },
      )
    },
    { scope: root },
  )

  return (
    <section id="about" ref={root} className="relative bg-ink px-6 md:px-12 py-[18vh]">
      <div className="grid gap-10 md:grid-cols-12">
        <p className="md:col-span-3 font-mono text-[12px] uppercase tracking-[0.12em] text-kraft-light" data-reveal>
          About us
        </p>
        <p className="ab-text md:col-span-9 text-[clamp(1.8rem,3.6vw,3.6rem)] font-medium leading-[1.12] tracking-[-0.025em] text-cream">
          {TEXT.split(' ').map((w, i) => {
            const em = w.startsWith('*')
            return (
              <span key={i} className={`ab-word ${em ? 'font-serif italic font-normal text-kraft-light' : ''}`}>
                {w.replaceAll('*', '')}{' '}
              </span>
            )
          })}
        </p>
      </div>
      <div className="mt-[14vh] grid gap-px bg-cream/10 md:grid-cols-2 lg:grid-cols-4 border border-cream/10">
        {PILLARS.map(([t, d], i) => (
          <div key={t} className="group relative bg-ink p-8 md:p-10 overflow-hidden" data-reveal>
            <span className="absolute inset-0 origin-bottom scale-y-0 bg-kraft transition-transform duration-700 ease-[cubic-bezier(.7,0,.2,1)] group-hover:scale-y-100" />
            <div className="relative transition-colors duration-500 group-hover:text-ink">
              <span className="font-mono text-xs text-kraft-light group-hover:text-ink/70">0{i + 1}</span>
              <h3 className="mt-10 text-2xl font-display font-normal tracking-tight">{t}</h3>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-cream/75 group-hover:text-ink/80">{d}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
