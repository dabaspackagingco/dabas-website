import { useEffect, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP } from './lib/gsap'
import { useLenis } from './lib/lenis'
import { getKraftDataURL } from './lib/kraft'
import Preloader from './components/Preloader'
import Cursor from './components/Cursor'
import Grain from './components/Grain'
import Nav from './components/Nav'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import About from './components/About'
import Anatomy from './components/Anatomy'
import Catalogue from './components/Catalogue'
import Process from './components/Process'
import Stats from './components/Stats'
import QuoteBuilder from './components/QuoteBuilder'
import Footer from './components/Footer'

export default function App() {
  const [ready, setReady] = useState(false)
  useLenis(!ready)

  useEffect(() => {
    document.documentElement.style.setProperty('--kraft-img', `url(${getKraftDataURL(256)})`)
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
  }, [])

  // generic fade-up for anything tagged data-reveal
  useGSAP(() => {
    gsap.utils.toArray('[data-reveal]').forEach((el) => {
      gsap.from(el, { y: 50, autoAlpha: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } })
    })
  })

  return (
    <>
      <Preloader onReveal={() => setReady(true)} />
      <Cursor />
      <Grain />
      <Nav />
      <main>
        <Hero ready={ready} />
        <Marquee />
        <About />
        <Anatomy />
        <Catalogue />
        <Process />
        <Stats />
        <QuoteBuilder />
      </main>
      <Footer />
    </>
  )
}
