import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { gsap } from '../lib/gsap'
import { SITE } from '../data/site'
import Magnetic from './Magnetic'

const BoxPreview = lazy(() => import('./three/BoxPreview'))

// Rough combined board grammage per ply — for estimates only. TODO: tune to your specs.
const GSM = { 3: 450, 5: 750, 7: 1050 }
const PRINTS = ['Plain', 'Single colour', 'Double colour', 'Multicolour']
const LIMITS = { min: 50, max: 1200 }

function DimInput({ label, value, onChange }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between font-mono text-[12px] uppercase tracking-[0.12em] text-cream/70">
        {label}
        <span className="flex items-baseline gap-1">
          <input
            type="number"
            min={LIMITS.min}
            max={LIMITS.max}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            onBlur={(e) => onChange(Math.min(LIMITS.max, Math.max(LIMITS.min, Number(e.target.value) || LIMITS.min)))}
            className="w-20 bg-transparent text-right text-xl font-semibold tracking-tight text-cream outline-none"
          />
          <span>mm</span>
        </span>
      </span>
      <input
        type="range"
        min={LIMITS.min}
        max={LIMITS.max}
        step={5}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="range mt-3 w-full"
        style={{ '--p': `${((value - LIMITS.min) / (LIMITS.max - LIMITS.min)) * 100}%` }}
      />
    </label>
  )
}

function Segmented({ options, value, onChange, format = (o) => o }) {
  return (
    <div
      className={`grid gap-1 border border-cream/15 p-1 ${
        options.length > 3 ? 'grid-cols-2 rounded-2xl sm:grid-cols-4 sm:rounded-full' : 'grid-flow-col auto-cols-fr rounded-full'
      }`}
    >
      {options.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => onChange(o)}
          className={`min-w-0 rounded-full px-2 py-2 font-mono text-[12px] uppercase tracking-[0.08em] sm:px-3 sm:tracking-[0.12em] transition-colors duration-300 ${
            o === value ? 'bg-kraft text-ink' : 'text-cream/75 hover:text-cream'
          }`}
        >
          {format(o)}
        </button>
      ))}
    </div>
  )
}

export default function QuoteBuilder() {
  const [dims, setDims] = useState({ L: 400, W: 300, H: 250 })
  const [ply, setPly] = useState(5)
  const [print, setPrint] = useState('Plain')
  const [qty, setQty] = useState(1000)
  const [name, setName] = useState('')
  const [open, setOpen] = useState(false)

  const safe = {
    L: Math.min(LIMITS.max, Math.max(LIMITS.min, dims.L || LIMITS.min)),
    W: Math.min(LIMITS.max, Math.max(LIMITS.min, dims.W || LIMITS.min)),
    H: Math.min(LIMITS.max, Math.max(LIMITS.min, dims.H || LIMITS.min)),
  }

  const calc = useMemo(() => {
    const { L, W, H } = safe
    const sheetL = 2 * (L + W) + 35 // + glue flap
    const sheetW = H + W // two flaps of W/2
    const area = (sheetL * sheetW) / 1e6
    const grams = area * GSM[ply]
    return {
      sheet: `${sheetL} × ${sheetW}`,
      area: area.toFixed(3),
      weight: Math.round(grams),
      total: ((grams * (qty || 0)) / 1000).toLocaleString('en-IN', { maximumFractionDigits: 0 }),
      cbm: ((L * W * H) / 1e9).toFixed(4),
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safe.L, safe.W, safe.H, ply, qty])

  const message = [
    `Hi ${SITE.name}, I'd like a quote:`,
    `• Box: RSC ${safe.L} × ${safe.W} × ${safe.H} mm (L×W×H, inner)`,
    `• Board: ${ply}-ply`,
    `• Printing: ${print}`,
    `• Quantity: ${qty || '—'} pcs`,
    name && `• From: ${name}`,
  ]
    .filter(Boolean)
    .join('\n')

  const set = (k) => (v) => setDims((d) => ({ ...d, [k]: v }))

  return (
    <section id="quote" className="relative bg-ink px-6 md:px-12 py-[14vh]">
      <div className="mb-12 md:mb-16 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="font-mono text-[12px] uppercase tracking-[0.12em] text-kraft-light" data-reveal>
            Get a quote
          </p>
          <h2 className="mt-6 text-[clamp(2.8rem,6vw,6.5rem)] font-display font-normal leading-[0.9] tracking-[-0.025em]" data-reveal>
            Work out your box,
            <br />
            then send it to us.
          </h2>
        </div>
        <p className="max-w-sm text-cream/75 leading-relaxed" data-reveal>
          Enter the inside size and choose the ply and printing. The box on the left changes as you type. Send the details on WhatsApp and we'll reply with a price.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 3D preview */}
        <div className="relative min-w-0 h-[52svh] lg:h-auto lg:min-h-[640px] lg:col-span-7 overflow-hidden rounded-[28px] border border-cream/10 bg-[radial-gradient(70%_60%_at_50%_40%,#2a2119,#120f0c)]">
          <Suspense fallback={null}>
            <BoxPreview dims={safe} ply={ply} open={open} />
          </Suspense>
          <div className="pointer-events-none absolute left-5 top-5 font-mono text-[12px] uppercase tracking-[0.12em] text-cream/70">
            Drag to turn the box
          </div>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="absolute bottom-5 left-5 rounded-full border border-cream/20 bg-ink/60 px-4 py-2 font-mono text-[12px] uppercase tracking-[0.12em] backdrop-blur transition-colors hover:bg-cream hover:text-ink"
          >
            {open ? 'Close flaps' : 'Open flaps'}
          </button>
        </div>

        {/* controls */}
        <div className="min-w-0 lg:col-span-5 rounded-[28px] border border-cream/10 bg-ink-2 p-6 md:p-8 flex flex-col gap-7">
          <div className="grid gap-6">
            <DimInput label="Length" value={dims.L} onChange={set('L')} />
            <DimInput label="Width" value={dims.W} onChange={set('W')} />
            <DimInput label="Height" value={dims.H} onChange={set('H')} />
          </div>
          <div className="grid gap-3">
            <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-cream/70">Board</span>
            <Segmented options={[3, 5, 7]} value={ply} onChange={setPly} format={(o) => `${o}-ply`} />
          </div>
          <div className="grid gap-3">
            <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-cream/70">Printing</span>
            <Segmented options={PRINTS} value={print} onChange={setPrint} />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="grid gap-2">
              <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-cream/70">Quantity</span>
              <input type="number" min={1} value={qty} onChange={(e) => setQty(Number(e.target.value))} className="field" />
            </label>
            <label className="grid gap-2">
              <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-cream/70">Your name / company</span>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Optional" className="field" />
            </label>
          </div>

          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-cream/10 bg-cream/10 font-mono text-[12px] uppercase tracking-[0.1em]">
            {[
              ['Sheet size (mm)', calc.sheet],
              ['Board / box', `${calc.area} m²`],
              ['Est. weight / box', `${calc.weight} g`],
              ['Est. total weight', `${calc.total} kg`],
            ].map(([k, v]) => (
              <div key={k} className="bg-ink-2 p-4">
                <dt className="text-cream/70">{k}</dt>
                <dd className="mt-1.5 text-sm normal-case tracking-normal text-cream">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="-mt-3 text-[12px] text-cream/70">Estimates for a standard RSC. Final pricing depends on paper grade, GSM and print.</p>

          <div className="mt-auto flex flex-wrap gap-3">
            <Magnetic className="flex-1">
              <a
                href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`}
                target="_blank"
                rel="noreferrer"
                className="btn-primary w-full justify-center"
                data-cursor="Send"
              >
                Send on WhatsApp →
              </a>
            </Magnetic>
            <a
              href={`mailto:${SITE.email}?subject=${encodeURIComponent('Quote request: corrugated boxes')}&body=${encodeURIComponent(message)}`}
              className="btn-ghost"
            >
              Email
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
