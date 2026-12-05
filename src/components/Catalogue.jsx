import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { PRODUCTS } from '../data/site'
import { scrollToTarget } from '../lib/lenis'
import Dieline from './Dieline'

function Card({ p, i }) {
  const ref = useRef()
  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    gsap.to(ref.current, { rotateY: x * 8, rotateX: -y * 8, duration: 0.2, ease: 'power2.out', overwrite: true })
    ref.current.style.setProperty('--mx', `${(x + 0.5) * 100}%`)
    ref.current.style.setProperty('--my', `${(y + 0.5) * 100}%`)
  }
  const onLeave = () => gsap.to(ref.current, { rotateY: 0, rotateX: 0, duration: 0.9, ease: 'elastic.out(1,0.5)' })

  return (
    <div className="[perspective:1200px] shrink-0">
      <article
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        onClick={() => scrollToTarget('#quote')}
        data-cursor="Enquire"
        className="product-card group relative flex h-[72svh] w-[82vw] md:w-[34vw] flex-col overflow-hidden rounded-[28px] border border-cream/10 bg-ink-2 p-6 md:p-8"
      >
        <div className="card-sheen pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        <div className="relative flex items-start justify-between gap-3">
          <span className="min-w-0 font-mono text-[12px] uppercase tracking-[0.12em] text-kraft-light">{p.kind}</span>
          <span className="shrink-0 whitespace-nowrap rounded-full border border-cream/15 px-3 py-1.5 font-mono text-[12px] uppercase tracking-[0.12em] text-cream/70">
            {p.ply} ply
          </span>
        </div>

        <div className="relative my-4 flex flex-1 items-center justify-center min-h-0">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(241,233,220,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(241,233,220,0.04)_1px,transparent_1px)] bg-[size:24px_24px] rounded-2xl" />
          <Dieline type={p.dieline} className="relative h-full max-h-[30svh] w-full transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.04]" />
        </div>

        <div className="relative">
          <h3 className="text-2xl md:text-[2rem] font-display font-normal leading-tight tracking-tight">{p.name}</h3>
          <p className="mt-2 text-sm leading-relaxed text-cream/75">{p.blurb}</p>
          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-cream/10 pt-4 font-mono text-[12px] uppercase tracking-[0.12em]">
            <dt className="text-cream/70">Printing</dt>
            <dd className="text-cream/80">{p.print}</dd>
            <dt className="text-cream/70">Ideal for</dt>
            <dd className="text-cream/80">{p.use}</dd>
          </dl>
        </div>
      </article>
    </div>
  )
}

/** Vertical scroll drives a horizontal track (CSS sticky + scrubbed tween). */
export default function Catalogue() {
  const root = useRef()
  const track = useRef()

  useGSAP(
    () => {
      const distance = () => track.current.scrollWidth - window.innerWidth
      const setHeight = () => (root.current.style.height = `${distance() + window.innerHeight}px`)
      setHeight()
      ScrollTrigger.addEventListener('refreshInit', setHeight)

      const tween = gsap.to(track.current, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
          invalidateOnRefresh: true,
          // On phones a card is nearly the full screen width, so when scrolling stops,
          // settle on the nearest panel, centred, instead of leaving it half off-screen.
          snap: {
            snapTo: (value) => {
              if (window.innerWidth >= 768) return value
              const d = distance()
              const points = [...track.current.children].map((el) =>
                Math.min(1, Math.max(0, (el.offsetLeft + el.offsetWidth / 2 - window.innerWidth / 2) / d)),
              )
              return gsap.utils.snap(points, value)
            },
            duration: { min: 0.2, max: 0.6 },
            delay: 0.08,
            ease: 'power2.inOut',
          },
        },
      })
      gsap.to('.cat-bar', {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: true },
      })

      gsap.utils.toArray('.product-card').forEach((card, i) => {
        ScrollTrigger.create({
          trigger: card,
          containerAnimation: tween,
          start: 'left 85%',
          onEnter: () => card.classList.add('is-drawn'),
          onToggle: (s) => s.isActive && (document.querySelector('.cat-count').textContent = String(i + 1).padStart(2, '0')),
          end: 'right 15%',
        })
      })

      return () => ScrollTrigger.removeEventListener('refreshInit', setHeight)
    },
    { scope: root },
  )

  return (
    <section id="products" ref={root} className="relative bg-ink">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div ref={track} className="flex h-full w-max items-center gap-5 md:gap-8 pl-6 md:pl-12 pr-[8vw] will-change-transform">
          {/* intro panel */}
          <div className="flex w-[82vw] md:w-[38vw] shrink-0 flex-col justify-center pr-6">
            <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-kraft-light">Products</p>
            <h2 className="mt-6 text-[clamp(3rem,7vw,7.5rem)] font-display font-normal leading-[0.9] tracking-[-0.025em]">
              What we make
            </h2>
            <p className="mt-8 max-w-md text-cream/75 leading-relaxed">
              Shipping cartons, die-cut mailers, printed boxes and heavy 7 ply export boxes. Every size is made to order.
            </p>
            <p className="mt-10 flex items-center gap-4 font-mono text-[12px] uppercase tracking-[0.12em] text-cream/70">
              Scroll to see more <span className="inline-block animate-[nudge_1.4s_ease-in-out_infinite]">→</span>
            </p>
          </div>

          {PRODUCTS.map((p, i) => (
            <Card key={p.name} p={p} i={i} />
          ))}

          {/* outro panel */}
          <a
            href="#quote"
            onClick={(e) => (e.preventDefault(), scrollToTarget('#quote'))}
            data-cursor="Build"
            className="group flex h-[72svh] w-[82vw] md:w-[30vw] shrink-0 flex-col justify-between rounded-[28px] bg-kraft p-8 text-ink"
          >
            <p className="font-mono text-[12px] uppercase tracking-[0.12em]">Not in the list?</p>
            <div>
              <p className="text-[clamp(2.2rem,4vw,4rem)] font-display font-normal leading-[0.95] tracking-[-0.02em]">
                Send us your size. We'll make it.
              </p>
              <span className="mt-8 inline-flex h-16 w-16 items-center justify-center rounded-full bg-ink text-cream text-2xl transition-transform duration-500 group-hover:rotate-[-45deg] group-hover:scale-110">
                →
              </span>
            </div>
          </a>
        </div>

        {/* progress */}
        <div className="absolute bottom-6 left-6 right-6 md:left-12 md:right-12 flex items-center gap-6 font-mono text-[12px] uppercase tracking-[0.12em] text-cream/70">
          <span>
            <span className="cat-count text-cream">01</span> / {String(PRODUCTS.length).padStart(2, '0')}
          </span>
          <span className="relative h-px flex-1 bg-cream/15">
            <span className="cat-bar absolute inset-0 origin-left scale-x-0 bg-kraft" />
          </span>
        </div>
      </div>
    </section>
  )
}
