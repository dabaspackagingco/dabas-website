import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { SITE } from '../data/site'
import { scrollToTarget } from '../lib/lenis'
import Magnetic from './Magnetic'
import ShippingLabel from './ShippingLabel'

export default function Footer() {
  const root = useRef()
  useGSAP(
    () => {
      gsap.from('.ft-letter', {
        yPercent: 100,
        duration: 1.4,
        ease: 'expo.out',
        stagger: 0.06,
        scrollTrigger: { trigger: '.ft-word', start: 'top 95%' },
      })
    },
    { scope: root },
  )

  return (
    <footer id="contact" ref={root} className="kraft-surface relative overflow-hidden bg-kraft text-ink">
      <div className="relative px-6 md:px-12 pt-[14vh]">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="font-mono text-[13px] font-medium uppercase tracking-[0.12em]">Contact</p>
            <h2 className="mt-6 text-[clamp(2.8rem,6.5vw,7rem)] font-display font-normal leading-[0.9] tracking-[-0.025em]">
              Need boxes?
              <br />
              Call or WhatsApp us.
            </h2>
            <div className="mt-10 flex flex-wrap gap-3">
              <Magnetic>
                <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noreferrer" className="btn-dark" data-cursor="Chat">
                  WhatsApp us
                </a>
              </Magnetic>
              <Magnetic>
                <a href={`tel:${SITE.phone.replace(/\s/g, '')}`} className="btn-dark-ghost" data-cursor="Call">
                  {SITE.phone}
                </a>
              </Magnetic>
            </div>
          </div>
          <div className="md:col-span-5 md:self-center">
            <ShippingLabel />
          </div>
        </div>

        <div className="ft-word mt-[10vh] flex justify-between overflow-hidden font-display font-normal leading-[0.8] tracking-[-0.035em] text-[25vw] select-none">
          {[...SITE.short].map((c, i) => (
            <span key={i} className="ft-letter inline-block">
              {c}
            </span>
          ))}
        </div>
      </div>
      <div className="relative flex flex-col md:flex-row justify-between gap-3 border-t border-ink/25 px-6 md:px-12 py-5 font-mono text-[13px] font-medium uppercase tracking-[0.12em]">
        <span>© {new Date().getFullYear()} {SITE.name}</span>
        <nav className="flex flex-wrap gap-x-6 gap-y-2">
          {[
            ['Products', '#products'],
            ['Process', '#process'],
            ['Get a quote', '#quote'],
          ].map(([l, h]) => (
            <a key={h} href={h} onClick={(e) => (e.preventDefault(), scrollToTarget(h))} className="hover:underline underline-offset-4">
              {l}
            </a>
          ))}
        </nav>
        <button onClick={() => scrollToTarget('#top')} className="text-left hover:underline">
          Back to top ↑
        </button>
      </div>
    </footer>
  )
}
