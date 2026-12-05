import { useMemo, useRef, useState } from 'react'
import { ScrollTrigger, useGSAP } from '../lib/gsap'
import { PLIES, FLUTES } from '../data/site'
import { getKraftDataURL } from '../lib/kraft'

const layerName = (i, n) => {
  if (i === 0) return 'Outer liner'
  if (i === n - 1) return 'Inner liner'
  return i % 2 ? 'Fluted medium' : 'Middle liner'
}

/** Side-on cross-section of the board: straight liners + sine-wave flutes. */
function Profile({ n }) {
  const walls = (n - 1) / 2
  const gap = 26
  const w = 320
  const paths = []
  for (let k = 0; k <= walls; k++) paths.push(`M0 ${k * gap + 2}H${w}`)
  for (let k = 0; k < walls; k++) {
    let d = ''
    for (let x = 0; x <= w; x += 2) {
      const y = k * gap + 2 + gap / 2 - Math.cos((x / w) * Math.PI * 2 * 9) * (gap / 2 - 2)
      d += `${x ? 'L' : 'M'}${x} ${y.toFixed(1)}`
    }
    paths.push(d)
  }
  return (
    <svg key={n} viewBox={`0 0 ${w} ${walls * gap + 4}`} className="w-full max-w-[320px] overflow-visible">
      {paths.map((d, i) => (
        <path key={i} d={d} pathLength="1" className="draw-in" style={{ animationDelay: `${i * 0.08}s` }} stroke="#e0b27a" strokeWidth="2" fill="none" />
      ))}
    </svg>
  )
}

export default function Anatomy() {
  const root = useRef()
  const stack = useRef()
  const [active, setActive] = useState(0)
  const kraft = useMemo(() => getKraftDataURL(256), [])
  const n = PLIES[active].n

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (s) => {
          const p = s.progress
          stack.current.style.setProperty('--explode', Math.min(1, p * 5).toFixed(3))
          setActive(Math.min(2, Math.floor(p * 3)))
        },
      })
    },
    { scope: root },
  )

  return (
    <section id="anatomy" ref={root} className="relative h-[340vh] bg-ink-2">
      <div className="sticky top-0 flex h-svh flex-col md:flex-row items-center gap-6 md:gap-0 overflow-hidden px-6 md:px-12 pt-24 pb-8 md:py-0">
        {/* copy */}
        <div className="w-full md:w-[42%] md:pr-10">
          <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-kraft-light">Board strength</p>
          <h2 className="mt-5 text-[clamp(2.4rem,5vw,5rem)] font-display font-normal leading-[0.95] tracking-[-0.02em]">
            3, 5 or 7 ply. Choose by weight.
          </h2>
          <div className="mt-8 md:mt-12 flex flex-col">
            {PLIES.map((p, i) => (
              <div
                key={p.n}
                className={`border-t border-cream/10 py-4 md:py-5 transition-all duration-500 ${i === active ? 'opacity-100' : 'opacity-50'}`}
              >
                <div className="flex items-baseline justify-between">
                  <h3 className="text-2xl md:text-3xl font-display font-normal tracking-tight">
                    {p.name} <span className="ml-2 font-mono text-[12px] uppercase tracking-[0.12em] text-cream/70">{p.sub}</span>
                  </h3>
                  <span className={`h-2 w-2 rounded-full transition-colors ${i === active ? 'bg-kraft' : 'bg-cream/20'}`} />
                </div>
                <div className={`grid transition-[grid-template-rows] duration-700 ease-[cubic-bezier(.7,0,.2,1)] ${i === active ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                  <div className="overflow-hidden">
                    <p className="pt-3 max-w-md text-sm md:text-base leading-relaxed text-cream/75">{p.desc}</p>
                    <p className="pt-3 font-mono text-[12px] uppercase tracking-[0.12em] text-kraft-light">{p.load}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* exploded board */}
        <div className="relative flex w-full md:w-[58%] flex-1 md:h-full items-center justify-center">
          <div className="absolute right-0 top-1/2 hidden lg:flex -translate-y-1/2 flex-col gap-2 font-mono text-[12px] uppercase tracking-[0.12em]">
            {Array.from({ length: 7 }, (_, i) => (
              <span key={i} className={`transition-all duration-500 ${i < n ? 'opacity-70 translate-x-0' : 'opacity-0 translate-x-4'}`}>
                {String(i + 1).padStart(2, '0')} · {i < n ? layerName(i, n) : ''}
              </span>
            ))}
          </div>

          <div className="[perspective:1600px] scale-[0.62] md:scale-90 lg:scale-100">
            <div ref={stack} className="ply-stack relative h-[300px] w-[300px]" style={{ '--n': n }}>
              {Array.from({ length: 7 }, (_, i) => {
                const flute = i % 2 === 1
                const on = i < n
                return (
                  <div
                    key={i}
                    className={`ply-layer ${flute ? 'is-flute' : ''}`}
                    style={{
                      '--i': i,
                      opacity: on ? 1 : 0,
                      backgroundImage: flute ? undefined : `url(${kraft})`,
                      filter: on ? 'none' : 'blur(6px)',
                    }}
                  />
                )
              })}
            </div>
          </div>

          <div className="absolute bottom-0 left-0 right-0 flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
            <div className="w-56 md:w-72">
              <p className="mb-3 font-mono text-[12px] uppercase tracking-[0.12em] text-cream/70">Cross-section · {n}-ply</p>
              <Profile n={n} />
            </div>
            <div className="hidden md:flex gap-2">
              {FLUTES.map(([f, mm]) => (
                <span key={f} className="rounded-full border border-cream/15 px-3 py-1.5 font-mono text-[12px] uppercase tracking-[0.1em] text-cream/70">
                  <b className="text-kraft-light">{f}</b> · {mm}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
