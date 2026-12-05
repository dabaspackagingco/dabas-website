// Flat dielines drawn as SVG: solid = cut, dashed = crease. Units are arbitrary.

function rsc({ L = 120, W = 80, H = 95, glue = 16 }) {
  const f = W / 2
  const xs = [0, L, L + W, 2 * L + W, 2 * L + 2 * W]
  const g = 2.5
  const cuts = []
  for (let i = 0; i < 4; i++) {
    const a = xs[i] + (i ? g : 0)
    const b = xs[i + 1] - g
    cuts.push(`M${a} ${f}V0H${b}V${f}`)
    cuts.push(`M${a} ${f + H}V${2 * f + H}H${b}V${f + H}`)
  }
  cuts.push(`M0 ${f}V${f + H}`)
  cuts.push(`M${xs[4]} ${f}L${xs[4] + glue} ${f + 8}V${f + H - 8}L${xs[4]} ${f + H}`)
  const creases = [`M0 ${f}H${xs[4]}`, `M0 ${f + H}H${xs[4]}`, ...xs.slice(1).map((x) => `M${x} ${f}V${f + H}`)]
  return { cuts, creases, w: xs[4] + glue, h: 2 * f + H }
}

function mailer({ L = 130, W = 95, H = 32, double = true }) {
  const sw = double ? 2 * H : H // side wall (+ inner fold)
  const tk = 0.75 * H // tuck flap
  const x0 = sw
  const x1 = sw + L
  const b0 = tk + W + H
  const bottom = b0 + W + (double ? 2 * H : H)
  const ear = 0.7 * H
  const r = 8
  const d = [
    `M${x0} ${tk}V${r}Q${x0} 0 ${x0 + r} 0H${x1 - r}Q${x1} 0 ${x1} ${r}V${tk}`,
    `L${x1 + ear} ${tk + 0.15 * W}V${tk + 0.92 * W}L${x1} ${tk + W}`,
    `V${b0}H${x1 + sw}V${b0 + W}H${x1}V${bottom}H${x0}V${b0 + W}H0V${b0}H${x0}`,
    `V${tk + W}L${x0 - ear} ${tk + 0.92 * W}V${tk + 0.15 * W}Z`,
  ].join('')
  const creases = [
    `M${x0} ${tk}H${x1}`,
    `M${x0} ${tk + W}H${x1}`,
    `M${x0} ${b0}H${x1}`,
    `M${x0} ${b0 + W}H${x1}`,
    `M${x0} ${tk}V${tk + W}`,
    `M${x1} ${tk}V${tk + W}`,
    `M${x0} ${b0}V${b0 + W}`,
    `M${x1} ${b0}V${b0 + W}`,
  ]
  if (double) {
    creases.push(`M${x0} ${b0 + W + H}H${x1}`, `M${H} ${b0}V${b0 + W}`, `M${x1 + H} ${b0}V${b0 + W}`)
  }
  return { cuts: [d], creases, w: x1 + sw, h: bottom }
}

function tray({ L = 150, W = 100, H = 38 }) {
  const cx = H + L / 2
  const r = 26
  const d = `M${H} 0H${H + L}V${H}H${2 * H + L}V${H + W}H${H + L}V${2 * H + W}H${cx + r}A${r} ${r} 0 0 0 ${cx - r} ${2 * H + W}H${H}V${H + W}H0V${H}H${H}Z`
  const ears = [
    `M${H} ${H}L${H - 14} ${H - 14}`,
    `M${H + L} ${H}L${H + L + 14} ${H - 14}`,
    `M${H} ${H + W}L${H - 14} ${H + W + 14}`,
    `M${H + L} ${H + W}L${H + L + 14} ${H + W + 14}`,
  ]
  const creases = [`M${H} ${H}H${H + L}V${H + W}H${H}Z`]
  return { cuts: [d, ...ears], creases, w: 2 * H + L, h: 2 * H + W }
}

function partition() {
  const strip = (y, fromTop) => {
    const len = 260
    const hgt = 36
    const slots = [65, 130, 195]
    let d = `M0 ${y}`
    if (fromTop) {
      slots.forEach((s) => (d += `H${s - 2}V${y + hgt / 2}H${s + 2}V${y}`))
      d += `H${len}V${y + hgt}H0Z`
    } else {
      d += `H${len}V${y + hgt}`
      ;[...slots].reverse().forEach((s) => (d += `H${s + 2}V${y + hgt / 2}H${s - 2}V${y + hgt}`))
      d += `H0Z`
    }
    return d
  }
  return { cuts: [strip(0, true), strip(52, true), strip(104, false), strip(156, false)], creases: [], w: 260, h: 192 }
}

function sheet() {
  const w = 280
  const cuts = []
  const layers = [0, 34, 68]
  layers.forEach((y) => cuts.push(`M0 ${y}H${w}`))
  for (let k = 0; k < 2; k++) {
    let d = ''
    for (let x = 0; x <= w; x += 2) {
      const y = layers[k] + 17 - Math.cos((x / w) * Math.PI * 2 * 8) * 15
      d += `${x ? 'L' : 'M'}${x} ${y.toFixed(1)}`
    }
    cuts.push(d)
  }
  // a rolled sheet hint
  cuts.push(`M40 120H240`, `M40 150H240`, `M40 120A15 15 0 0 0 40 150`, `M240 120A15 15 0 0 1 240 150`)
  return { cuts, creases: [`M40 135H240`], w, h: 152 }
}

function diecut({ L = 90, W = 55, H = 100, T = 18, g = 14 }) {
  const y0 = W + T
  const y1 = y0 + H
  const x = [g, g + L, g + L + W, g + 2 * L + W, g + 2 * L + 2 * W]
  const D = 0.6 * W
  const dust = (a, b, y, dir) => `M${a} ${y}L${a + 6} ${y + dir * D}H${b - 14}L${b} ${y}`
  const lid = (a, b, y, dir) => {
    const e = y + dir * W
    const t = e + dir * T
    return `M${a} ${y}V${e}Q${a} ${t} ${a + T} ${t}H${b - T}Q${b} ${t} ${b} ${e}V${y}`
  }
  const cx = (x[2] + x[3]) / 2
  const cuts = [
    `M${g} ${y0}L0 ${y0 + 10}V${y1 - 10}L${g} ${y1}`,
    `M${x[0]} ${y0}H${x[1]}`,
    dust(x[1], x[2], y0, -1),
    lid(x[2], x[3], y0, -1),
    dust(x[3], x[4], y0, -1),
    `M${x[4]} ${y0}V${y1}`,
    lid(x[0], x[1], y1, 1),
    dust(x[1], x[2], y1, 1),
    `M${x[2]} ${y1}H${x[3]}`,
    dust(x[3], x[4], y1, 1),
    // handle slot on the back panel
    `M${cx - 18} ${y0 + 16}H${cx + 18}A6 6 0 0 1 ${cx + 18} ${y0 + 28}H${cx - 18}A6 6 0 0 1 ${cx - 18} ${y0 + 16}Z`,
    // display window on the front panel
    `M${x[0] + 18} ${y0 + 34}H${x[1] - 18}V${y1 - 18}H${x[0] + 18}Z`,
  ]
  const creases = [
    `M${g} ${y0}H${x[4]}`,
    `M${g} ${y1}H${x[4]}`,
    ...x.slice(0, 4).map((v) => `M${v} ${y0}V${y1}`),
    `M${x[2]} ${y0 - W}H${x[3]}`,
    `M${x[0]} ${y1 + W}H${x[1]}`,
  ]
  return { cuts, creases, w: x[4], h: y1 + W + T }
}

const SHAPES = {
  diecut: () => diecut({}),
  rsc: () => rsc({}),
  heavy: () => rsc({ L: 110, W: 90, H: 110, glue: 18 }),
  mailer: () => mailer({}),
  pizza: () => mailer({ L: 120, W: 120, H: 18, double: false }),
  tray: () => tray({}),
  partition,
  sheet,
}

export default function Dieline({ type, className = '' }) {
  const { cuts, creases, w, h } = SHAPES[type]()
  const pad = 20
  return (
    <svg
      viewBox={`${-pad} ${-pad} ${w + pad * 2} ${h + pad * 2}`}
      className={`dieline ${className}`}
      fill="none"
      strokeLinejoin="round"
      strokeLinecap="round"
      preserveAspectRatio="xMidYMid meet"
    >
      {creases.map((d, i) => (
        <path key={`c${i}`} d={d} className="dl-crease" vectorEffect="non-scaling-stroke" />
      ))}
      {cuts.map((d, i) => (
        <path
          key={`k${i}`}
          d={d}
          pathLength="1"
          className="dl-cut"
          style={{ transitionDelay: `${i * 0.06}s` }}
        />
      ))}
    </svg>
  )
}
