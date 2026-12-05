import { lazy, Suspense, useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap'
import { SITE } from '../data/site'
import { scrollToTarget } from '../lib/lenis'
import Magnetic from './Magnetic'

const HeroScene = lazy(() => import('./three/HeroScene'))

function Line({ text, className = '' }) {
  return (
    <span className="block overflow-hidden pb-[0.1em] -mb-[0.1em] whitespace-nowrap">
      <span className={`block ${className}`}>
        {[...text].map((ch, i) => (
          <span key={i} className="hero-char inline-block will-change-transform">
            {ch === ' ' ? ' ' : ch}
          </span>
        ))}
      </span>
    </span>
  )
}

function Step({ word, n, className }) {
  return (
    <span className="block overflow-hidden pb-[0.08em]">
      <span className={`invisible flex items-center gap-[0.25em] ${className}`}>
        <span className="font-sans not-italic font-medium text-[0.16em] tracking-[0.14em] text-cream/60 tabular-nums">0{n}</span>
        {word}
      </span>
    </span>
  )
}

export default function Hero({ ready }) {
  const root = useRef()
  const progress = useRef(0)

  // scroll-linked story
  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (s) => (progress.current = s.progress),
      })
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: true },
      })
      tl.to('.hero-intro', { yPercent: -25, autoAlpha: 0, duration: 0.2 }, 0.06)
        .to('.hero-hint', { autoAlpha: 0, duration: 0.08 }, 0.04)
        .fromTo('.hero-step-1', { yPercent: 110, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.08, ease: 'power3.out' }, 0.4)
        .fromTo('.hero-step-2', { yPercent: 110, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.08, ease: 'power3.out' }, 0.6)
        .fromTo('.hero-step-3', { yPercent: 110, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.08, ease: 'power3.out' }, 0.8)
        .to('.hero-bg-word', { xPercent: -30, duration: 1 }, 0)
        .to('.hero-progress', { scaleX: 1, duration: 1 }, 0)
    },
    { scope: root },
  )

  // entrance after the preloader
  useGSAP(
    () => {
      if (!ready) return
      gsap
        .timeline()
        .from('.hero-char', { yPercent: 115, rotate: 8, duration: 1.3, ease: 'expo.out', stagger: 0.022 })
        .from('.hero-fade', { autoAlpha: 0, y: 24, duration: 1, stagger: 0.08, ease: 'power3.out' }, 0.35)
        .from('.hero-bg-word', { autoAlpha: 0, duration: 2 }, 0)
    },
    { scope: root, dependencies: [ready] },
  )

  return (
    <section id="top" ref={root} className="relative h-[300vh] bg-ink">
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* ambient glow + giant outline word */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_68%_45%,rgba(197,138,74,0.22),transparent_70%)]" />
        <div className="hero-bg-word pointer-events-none absolute top-1/2 left-0 -translate-y-1/2 whitespace-nowrap font-display font-normal leading-none text-outline text-[28vw] tracking-tighter opacity-60">
          CORRUGATED · CORRUGATED
        </div>

        <Suspense fallback={null}>
          <HeroScene progressRef={progress} ready={ready} />
        </Suspense>

        {/* intro copy */}
        <div className="hero-intro absolute inset-x-0 bottom-[16vh] md:bottom-auto md:top-1/2 md:-translate-y-[46%] px-6 md:px-12 pointer-events-none">
          <p className="hero-fade mb-6 font-mono text-[12px] uppercase tracking-[0.12em] text-kraft-light">
            Corrugated box manufacturer{SITE.since ? ` · Since ${SITE.since}` : ` · ${SITE.location}`}
          </p>
          <h1 className="font-display font-normal leading-[0.88] tracking-[-0.025em] text-cream text-[clamp(3.2rem,8.2vw,9.5rem)]">
            <Line text="Corrugated" />
            <Line text="boxes, made" />
            <Line text="to your size." className="font-serif italic font-normal tracking-[-0.02em] text-kraft-light" />
          </h1>
          <div className="hero-fade mt-8 flex flex-wrap items-center gap-4 pointer-events-auto">
            <Magnetic>
              <a
                href="#quote"
                onClick={(e) => (e.preventDefault(), scrollToTarget('#quote'))}
                className="btn-primary"
                data-cursor="Build"
              >
                Build your box
                <span aria-hidden>→</span>
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href="#products"
                onClick={(e) => (e.preventDefault(), scrollToTarget('#products'))}
                className="btn-ghost"
                data-cursor="View"
              >
                See catalogue
              </a>
            </Magnetic>
          </div>
        </div>

        {/* scroll story words */}
        <div className="absolute left-6 md:left-12 bottom-[14vh] md:bottom-[12vh] pointer-events-none font-serif italic text-[clamp(2.6rem,7vw,7.5rem)] leading-[0.95] text-cream">
          <Step n={1} word="Packed." className="hero-step-1" />
          <Step n={2} word="Taped." className="hero-step-2 text-kraft-light" />
          <Step n={3} word="Shipped." className="hero-step-3" />
        </div>

        {/* bottom rail */}
        <div className="absolute inset-x-0 bottom-0 px-6 md:px-12 pb-6 flex items-end justify-between gap-6 font-mono text-[12px] md:text-[12px] uppercase tracking-[0.12em] text-cream/75">
          <span className="hero-fade hidden md:block">{SITE.location}</span>
          <div className="hero-fade hero-hint flex flex-col items-center gap-2">
            <span>Scroll to pack</span>
            <span className="block h-8 w-px bg-cream/30 overflow-hidden">
              <span className="block h-1/2 w-full bg-kraft-light animate-[drip_1.6s_ease-in-out_infinite]" />
            </span>
          </div>
          <span className="hero-fade hidden md:block">3 · 5 · 7 Ply / Custom printed</span>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-[2px] bg-cream/10">
          <div className="hero-progress h-full origin-left scale-x-0 bg-kraft" />
        </div>
      </div>
    </section>
  )
}
