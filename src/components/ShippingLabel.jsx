import { useMemo } from 'react'
import { SITE } from '../data/site'

// Deterministic barcode-looking bars built from the phone digits (decorative only).
function Barcode({ seed }) {
  const bars = useMemo(() => {
    const digits = (seed.replace(/\D/g, '') + '07').split('').map(Number)
    const out = []
    digits.forEach((d, i) => {
      out.push({ w: 1 + (d % 3), gap: 1 + ((d + i) % 2) })
      out.push({ w: 1 + ((d + 1) % 2) * 2, gap: 1 + (i % 3 === 0 ? 1 : 0) })
    })
    return out
  }, [seed])
  return (
    <div className="flex h-12 items-stretch" aria-hidden="true">
      {bars.map((b, i) => (
        <span key={i} className="bg-ink" style={{ width: b.w * 2, marginRight: b.gap * 2 }} />
      ))}
    </div>
  )
}

function Row({ label, children, className = '' }) {
  return (
    <div className={`border-t-2 border-ink px-5 py-4 md:px-7 ${className}`}>
      <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-ink/60">{label}</p>
      <div className="mt-1.5">{children}</div>
    </div>
  )
}

export default function ShippingLabel() {
  const tel = SITE.phone.replace(/\s/g, '')
  const [hoursDays, hoursTime] = SITE.hours.split(' · ')

  return (
    <div className="relative mx-auto w-full max-w-[34rem] rotate-[-1.2deg] md:mr-0">
      {/* packing tape */}
      <div className="absolute -top-4 left-1/2 z-10 h-9 w-40 -translate-x-1/2 rotate-[2deg] bg-[#d9b07a]/70 shadow-sm backdrop-blur-[1px]" aria-hidden="true" />

      <div className="relative bg-[#f8f3ea] text-ink border-[3px] border-ink shadow-[0_30px_60px_-24px_rgba(40,20,5,0.55)] font-sans">
        {/* header */}
        <div className="flex items-center justify-between bg-ink px-5 py-2.5 text-cream md:px-7">
          <span className="text-sm font-extrabold uppercase tracking-[0.3em]">From</span>
          <span className="text-[12px] font-semibold uppercase tracking-[0.2em] text-kraft-light">Manufacturer · Direct</span>
        </div>

        {/* shipper */}
        <div className="px-5 py-5 md:px-7">
          <p className="font-display text-[clamp(1.9rem,3vw,2.6rem)] leading-none tracking-[-0.02em]">{SITE.name}</p>
          <div className="mt-3 text-xl font-semibold leading-snug md:text-2xl">
            {SITE.address.map((l) => (
              <p key={l}>{l}</p>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2">
          <Row label="Call / WhatsApp">
            <a href={`tel:${tel}`} className="text-2xl font-bold tracking-tight hover:underline underline-offset-4">
              {SITE.phone}
            </a>
          </Row>
          <Row label="Hours" className="sm:border-l-2">
            <p className="text-xl font-bold leading-tight">{hoursDays}</p>
            {hoursTime && <p className="text-lg font-semibold leading-tight">{hoursTime}</p>}
          </Row>
        </div>

        <Row label="Email">
          <a href={`mailto:${SITE.email}`} className="break-all text-xl font-bold hover:underline underline-offset-4 md:text-2xl">
            {SITE.email}
          </a>
        </Row>

        {/* barcode + GSTIN */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-t-[3px] border-ink px-5 py-4 md:px-7">
          <div>
            <Barcode seed={SITE.phone} />
            <p className="mt-1 font-mono text-[12px] font-semibold tracking-[0.3em]">{tel.replace('+', '')}</p>
          </div>
          <p className="text-sm font-bold uppercase tracking-[0.14em]">{SITE.gstin}</p>
        </div>
      </div>
    </div>
  )
}
