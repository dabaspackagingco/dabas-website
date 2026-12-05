import { SITE } from '../data/site'

const CITY = SITE.location.split(',')[0]

const PILLARS = [
  ['Factory-direct prices', 'No traders or agents in between, so you pay the manufacturer’s rate.'],
  ['Made to any size', 'Give us your product’s length, width and height. We build the box around it.'],
  ['Printed with your brand', 'Logo, product details and handling marks in one, two or more colours.'],
  ['Tested before dispatch', 'Every batch is checked in-house for bursting strength, GSM and moisture.'],
]

export default function About() {
  return (
    <section id="about" className="relative bg-ink px-6 md:px-12 py-[16vh]">
      <div>
        <div className="grid gap-10 md:grid-cols-12 md:gap-12">
          <div className="md:col-span-6" data-reveal>
            <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-kraft-light">About us</p>
            <h2 className="mt-6 font-display text-[clamp(2.2rem,4.4vw,4rem)] font-normal leading-[1.05] tracking-[-0.02em] text-cream">
              Strong boxes, <span className="italic text-kraft-light">straight from</span> the factory.
            </h2>
          </div>

          <div className="md:col-span-5 md:col-start-8 md:pt-12 space-y-5 text-[17px] md:text-lg leading-relaxed text-cream/70" data-reveal>
            <p>
              {SITE.since ? `Since ${SITE.since}, we have been making` : 'We make'} 3, 5 and 7 ply corrugated boxes in {CITY} for
              manufacturers, traders and online sellers.
            </p>
            <p>
              Everything is produced in our own factory, so we can offer{' '}
              <span className="text-cream">competitive prices without cutting corners</span> on strength or quality.
            </p>
          </div>
        </div>

        <ul className="mt-[12vh] grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map(([title, desc], i) => (
            <li key={title} className="border-t border-cream/15 pt-6" data-reveal>
              <span className="font-mono text-xs tracking-[0.12em] text-kraft-light">0{i + 1}</span>
              <h3 className="mt-4 font-display text-xl md:text-2xl font-normal tracking-tight text-cream">{title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-cream/60">{desc}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
