import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsap'
import { scrollToTarget, getLenis } from '../lib/lenis'
import { SITE } from '../data/site'
import Logo from './Logo'
import Magnetic from './Magnetic'

const LINKS = [
  ['Products', '#products'],
  ['Strength', '#anatomy'],
  ['Process', '#process'],
  ['Quote', '#quote'],
  ['Contact', '#contact'],
]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('')
  const [open, setOpen] = useState(false)
  const menu = useRef()

  // the bar is always visible; it just gains a frosted background once you leave the top
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  // highlight the link for the section currently in view
  useEffect(() => {
    const els = LINKS.map(([, h]) => document.querySelector(h)).filter(Boolean)
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive('#' + e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const el = menu.current
    if (open) {
      getLenis()?.stop()
      gsap.set(el, { display: 'flex' })
      gsap.fromTo(el, { clipPath: 'circle(0% at 100% 0%)' }, { clipPath: 'circle(150% at 100% 0%)', duration: 0.9, ease: 'expo.inOut' })
      gsap.fromTo(el.querySelectorAll('.m-link'), { yPercent: 110 }, { yPercent: 0, stagger: 0.06, duration: 0.9, ease: 'expo.out', delay: 0.35 })
    } else if (el.style.display === 'flex') {
      getLenis()?.start()
      gsap.to(el, { clipPath: 'circle(0% at 100% 0%)', duration: 0.7, ease: 'expo.inOut', onComplete: () => gsap.set(el, { display: 'none' }) })
    }
  }, [open])

  const go = (href) => (e) => {
    e.preventDefault()
    setOpen(false)
    setTimeout(() => scrollToTarget(href), open ? 450 : 0)
  }

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 text-cream transition-[background-color,border-color,padding] duration-500 ${
          scrolled || open
            ? 'border-b border-cream/10 bg-ink/75 py-3 backdrop-blur-xl backdrop-saturate-150'
            : 'border-b border-transparent py-5'
        }`}
      >
        <div className="flex items-center justify-between gap-6 px-6 md:px-12">
          <a href="#top" onClick={go('#top')} className="flex items-center gap-3" data-cursor="Top">
            <Logo className="h-8 w-8 text-kraft-light" />
            <span className="leading-none">
              <span className="block font-semibold tracking-[0.12em] text-sm">{SITE.short}</span>
              <span className="mt-1 block font-mono text-[12px] tracking-[0.12em] text-cream/70">PACKAGING CO.</span>
            </span>
          </a>
          <nav className="hidden md:flex items-center gap-9 font-mono text-[12px] uppercase tracking-[0.12em]">
            {LINKS.map(([label, href]) => (
              <a
                key={href}
                href={href}
                onClick={go(href)}
                className={`nav-link transition-colors duration-300 ${
                  active === href ? 'is-active text-kraft-light' : 'text-cream/75 hover:text-cream'
                }`}
              >
                <span data-text={label}>{label}</span>
              </a>
            ))}
          </nav>
          <div className="hidden md:block">
            <Magnetic>
              <a href="#quote" onClick={go('#quote')} className="btn-primary !py-2.5 !px-5 !text-[12px]" data-cursor="Quote">
                Get a quote
              </a>
            </Magnetic>
          </div>
          <button
            onClick={() => setOpen((o) => !o)}
            className="md:hidden font-mono text-[12px] uppercase tracking-[0.12em]"
            aria-expanded={open}
          >
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
      </header>

      <div ref={menu} className="fixed inset-0 z-40 hidden flex-col justify-end bg-kraft px-6 pb-12 text-ink">
        {LINKS.map(([label, href], i) => (
          <a key={href} href={href} onClick={go(href)} className="block overflow-hidden border-t border-ink/20 py-3">
            <span className="m-link flex items-baseline justify-between text-5xl font-display font-normal tracking-[-0.02em]">
              {label}
              <span className="font-mono text-xs">0{i + 1}</span>
            </span>
          </a>
        ))}
        <p className="mt-8 font-mono text-xs uppercase tracking-[0.12em]">{SITE.phone}</p>
      </div>
    </>
  )
}
