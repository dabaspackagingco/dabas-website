import { useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { PROCESS } from '../data/site'
import MachineSketch from './MachineSketch'

/** Odometer-style digit that rolls to the active step. */
function Roller({ value }) {
  return (
    <span className="relative inline-block h-[1em] overflow-hidden align-top">
      <span
        className="flex flex-col transition-transform duration-700 ease-[cubic-bezier(.7,0,.2,1)]"
        style={{ transform: `translateY(-${value * 10}%)` }}
      >
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="h-[1em] leading-none">
            {i}
          </span>
        ))}
      </span>
    </span>
  )
}

export default function Process() {
  const root = useRef()
  const [active, setActive] = useState(0)

  useGSAP(
    () => {
      gsap.fromTo(
        '.pr-fill',
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.pr-list', start: 'top 55%', end: 'bottom 55%', scrub: true } },
      )
      gsap.utils.toArray('.pr-step').forEach((el, i) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 55%',
          end: 'bottom 55%',
          toggleClass: 'is-active',
          onToggle: (s) => s.isActive && setActive(i),
        })
        gsap.from(el.querySelectorAll('.machine-sketch .ms-part'), {
          y: -14,
          autoAlpha: 0,
          duration: 0.7,
          stagger: 0.05,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 80%' },
        })
        gsap.from(el.querySelectorAll('.pr-in'), {
          y: 40,
          autoAlpha: 0,
          stagger: 0.08,
          duration: 1,
          ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 85%' },
        })
      })
    },
    { scope: root },
  )

  return (
    <section id="process" ref={root} className="relative bg-cream text-ink px-6 md:px-12 py-[16vh]">
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="md:sticky md:top-[16vh]">
            <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-kraft">Manufacturing</p>
            <h2 className="mt-6 text-[clamp(2.8rem,6vw,6.5rem)] font-display font-normal leading-[0.9] tracking-[-0.025em]">
              How your boxes
              <br />
              are made
            </h2>
            <div className="mt-10 hidden md:flex items-end gap-6">
              <span className="text-[11rem] font-display font-normal leading-none tracking-[-0.035em]">
                0<Roller value={active + 1} />
              </span>
              <span className="mb-6 max-w-[12rem] font-mono text-[12px] uppercase tracking-[0.12em] text-ink/70">
                Step {active + 1} of {PROCESS.length}
                <br />
                <span className="text-ink">{PROCESS[active][0]}</span>
              </span>
            </div>
          </div>
        </div>

        <ol className="pr-list relative md:col-span-7 md:pl-14">
          <span className="absolute left-0 top-0 bottom-0 hidden md:block w-px bg-ink/15">
            <span className="pr-fill absolute inset-0 origin-top bg-kraft" />
          </span>
          {PROCESS.map(([title, desc, machine, machineName], i) => (
            <li key={title} className="pr-step group relative border-t border-ink/15 py-10 md:py-14">
              <span className="absolute -left-14 top-14 hidden md:block h-3 w-3 -translate-x-1/2 rounded-full border-2 border-ink/30 bg-cream transition-all duration-500 group-[.is-active]:scale-150 group-[.is-active]:border-kraft group-[.is-active]:bg-kraft" />
              {machine && (
                <figure className="mb-8 max-w-md">
                  <div className="rounded-sm border border-ink/15 bg-[repeating-linear-gradient(0deg,transparent_0_15px,rgba(14,12,10,0.05)_15px_16px),repeating-linear-gradient(90deg,transparent_0_15px,rgba(14,12,10,0.05)_15px_16px)] p-5 opacity-80 grayscale-[35%] transition-[opacity,filter] duration-700 group-[.is-active]:opacity-100 group-[.is-active]:grayscale-0">
                    <MachineSketch id={machine} className="aspect-[16/9] w-full" />
                  </div>
                  <figcaption className="pr-in mt-2 font-mono text-[12px] uppercase tracking-[0.14em] text-kraft">{machineName}</figcaption>
                </figure>
              )}
              <p className="pr-in font-mono text-[12px] uppercase tracking-[0.12em] text-ink/70">Step {String(i + 1).padStart(2, '0')}</p>
              <h3 className="pr-in mt-3 text-3xl md:text-5xl font-display font-normal tracking-[-0.015em] transition-colors duration-500 text-ink/45 group-[.is-active]:text-ink">
                {title}
              </h3>
              <p className="pr-in mt-4 max-w-lg leading-relaxed text-ink/65">{desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
