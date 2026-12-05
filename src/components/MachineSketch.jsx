// Isometric (¾-view) drawings of the machines at each manufacturing step.
// Scenes are built from simple 3D primitives — boxes, cylinders, sheets — and
// projected to 2D. Parts are listed back-to-front, so later parts cover earlier ones.
// Axes: x = direction the board travels, y = machine width, z = up.
// Visible faces are +x (right), +y (left) and +z (top).

const C30 = Math.cos(Math.PI / 6)
const P = ([x, y, z]) => [(x - y) * C30, (x + y) * 0.5 - z]

const MAT = {
  body: { top: '#fbf7f0', left: '#eee3d2', right: '#d8c4a4' },
  metal: { top: '#e9e6e1', left: '#d1cbc2', right: '#aea69b' },
  dark: { top: '#6b625a', left: '#4b443e', right: '#36302b' },
  kraft: { top: '#e3b57c', left: '#cf9c60', right: '#b57c40' },
  red: { top: '#d0705a', left: '#b2472e', right: '#8e3521' },
  blue: { top: '#5f84ab', left: '#2d4f73', right: '#213b57' },
}

// ── primitives ────────────────────────────────────────────────
const box = (o, s, m = 'body') => {
  const [x0, y0, z0] = o
  const [x1, y1, z1] = [x0 + s[0], y0 + s[1], z0 + s[2]]
  const c = MAT[m]
  return [
    { pts: [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], fill: c.right },
    { pts: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], fill: c.left },
    { pts: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], fill: c.top },
  ]
}

function hull(points) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const lo = []
  for (const q of p) {
    while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop()
    lo.push(q)
  }
  const up = []
  for (const q of [...p].reverse()) {
    while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop()
    up.push(q)
  }
  return lo.slice(0, -1).concat(up.slice(0, -1))
}

const ring = (c, axis, r, at) =>
  Array.from({ length: 40 }, (_, i) => {
    const t = (i / 40) * Math.PI * 2
    const a = r * Math.cos(t)
    const b = r * Math.sin(t)
    if (axis === 'x') return [at, c[1] + a, c[2] + b]
    if (axis === 'y') return [c[0] + a, at, c[2] + b]
    return [c[0] + a, c[1] + b, at]
  })

/** Cylinder from centre `c` along +axis for `len`. Options: hub, teeth, spokes. */
const cyl = (c, axis, len, r, m = 'metal', opt = {}) => {
  const i = { x: 0, y: 1, z: 2 }[axis]
  const far = ring(c, axis, r, c[i])
  const near = ring(c, axis, r, c[i] + len)
  const col = MAT[m]
  const capFill = axis === 'x' ? col.right : axis === 'y' ? col.left : col.top
  const out = [
    { flat: hull([...far, ...near].map(P)), fill: col.right },
    { pts: near, fill: capFill },
  ]
  const nc = [...c]
  nc[i] += len
  if (opt.teeth) out.push({ pts: ring(c, axis, r + 1.2, c[i] + len), fill: 'none', cls: 'ms-teeth' })
  if (opt.hub) out.push({ pts: ring(nc, axis, r * 0.28, nc[i]), fill: col.top })
  if (opt.spokes) {
    for (let k = 0; k < opt.spokes; k++) {
      const t = (k / opt.spokes) * Math.PI * 2
      const e = [...nc]
      const [ja, jb] = axis === 'x' ? [1, 2] : axis === 'y' ? [0, 2] : [0, 1]
      e[ja] += r * 0.85 * Math.cos(t)
      e[jb] += r * 0.85 * Math.sin(t)
      out.push({ line: [nc, e] })
    }
  }
  return out
}

const poly = (pts, m = 'kraft', face = 'top') => [{ pts, fill: MAT[m][face] }]
const line = (...pts) => [{ line: pts }]
const thin = (...pts) => [{ line: pts, cls: 'ms-thin' }]

/** Text painted onto the +y (left) or +x (right) face, anchored at a 3D point. */
const label = (text, at, face = 'y', size = 4, cls = '') => [{ text, at, face, size, cls }]

/** A corrugated sheet lying flat: wavy edges, flute crest lines across. */
const fluted = (x0, x1, y0, y1, z, amp = 1.6, period = 5) => {
  const wave = (x) => z + amp * Math.sin(((x - x0) / period) * Math.PI * 2)
  const xs = []
  for (let x = x0; x <= x1; x += 0.5) xs.push(x)
  const out = poly([...xs.map((x) => [x, y1, wave(x)]), ...xs.reverse().map((x) => [x, y0, wave(x)])])
  for (let x = x0 + period / 4; x < x1; x += period) out.push(...thin([x, y0, z + amp], [x, y1, z + amp]))
  return out
}

/** A stack of flat sheets / blanks. */
const stack = (o, s, n, gap = 0.3, m = 'kraft') =>
  Array.from({ length: n }, (_, k) => box([o[0] + (k % 2) * 0.6, o[1], o[2] + k * (s[2] + gap)], s, m)).flat()

// ── scenes ───────────────────────────────────────────────────
const SCENES = {
  reel: [
    box([-8, -4, 0], [20, 58, 3], 'dark'),
    box([0, 0, 3], [6, 4, 30]),
    cyl([3, 5, 32], 'y', 40, 28, 'kraft', { hub: true }),
    thin(...ring([3, 5, 32], 'y', 20, 45).slice(0, 21)),
    box([58, 0, 0], [4, 4, 40]),
    cyl([60, 4, 40], 'y', 42, 3),
    poly([[3, 5, 60], [60, 5, 43], [60, 45, 43], [3, 45, 60]]),
    poly([[60, 5, 43], [110, 5, 43], [110, 45, 43], [60, 45, 43]]),
    box([58, 46, 0], [4, 4, 40]),
    box([0, 46, 3], [6, 4, 30]),
    cyl([3, -6, 32], 'y', 60, 2.4, 'dark'),
  ],
  corrugator: [
    cyl([-34, 6, 20], 'y', 38, 18, 'kraft', { hub: true }),
    box([0, 0, 0], [50, 5, 62]),
    poly([[-34, 6, 38], [18, 6, 58], [18, 44, 58], [-34, 44, 38]]),
    box([0, 5, 0], [50, 40, 30]),
    cyl([18, 5, 50], 'y', 40, 9, 'metal', { teeth: true, hub: true }),
    cyl([34, 5, 40], 'y', 40, 8, 'metal', { teeth: true, hub: true }),
    box([55, 5, 0], [50, 40, 26]),
    fluted(48, 105, 6, 44, 30),
    cyl([44, 2, 62], 'z', 16, 2, 'dark'),
    thin([44, 2, 82], [48, 0, 88], [44, -2, 94]),
    box([0, 45, 0], [5, 5, 62]),
    box([45, 45, 0], [5, 5, 62]),
    box([0, 45, 58], [50, 5, 5]),
    label('SINGLE FACER', [8, 50, 18], 'y', 3.6),
  ],
  paster: [
    box([0, 0, 0], [30, 5, 54]),
    box([-42, 5, 0], [40, 40, 26]),
    stack([-38, 9, 26], [32, 32, 1.4], 4),
    box([0, 5, 0], [30, 40, 26]),
    box([4, 5, 26], [22, 40, 6], 'dark'),
    cyl([15, 5, 36], 'y', 40, 7, 'metal', { hub: true }),
    cyl([15, 5, 50], 'y', 40, 6, 'metal', { hub: true }),
    box([32, 5, 0], [50, 40, 22]),
    stack([40, 9, 22], [34, 32, 2.2], 5),
    box([0, 45, 0], [5, 5, 58]),
    box([25, 45, 0], [5, 5, 58]),
    box([0, 45, 56], [30, 5, 4]),
    label('PASTING', [7, 50, 16], 'y', 4),
  ],
  rotary: [
    box([0, 0, 0], [36, 5, 58]),
    box([-38, 5, 0], [36, 40, 24]),
    poly([[-36, 8, 24.2], [-4, 8, 24.2], [-4, 42, 24.2], [-36, 42, 24.2]]),
    box([0, 5, 0], [36, 40, 22]),
    cyl([18, 5, 28], 'y', 40, 3, 'dark'),
    ...[10, 22, 34].map((y) => cyl([18, y, 28], 'y', 2, 7, 'metal')),
    cyl([18, 5, 44], 'y', 40, 3, 'dark'),
    ...[10, 22, 34].map((y) => cyl([18, y, 44], 'y', 2, 9, 'metal')),
    box([40, 5, 0], [44, 40, 20]),
    stack([46, 9, 20], [32, 32, 1.4], 4),
    thin([46, 19.7, 25.5], [78, 19.7, 25.5]),
    thin([46, 31.7, 25.5], [78, 31.7, 25.5]),
    box([0, 45, 0], [5, 5, 62]),
    box([31, 45, 0], [5, 5, 62]),
    box([0, 45, 58], [36, 5, 4]),
  ],
  rs4: [
    // feeder with board stack
    box([0, 0, 0], [26, 50, 30]),
    stack([3, 6, 30], [20, 38, 1.4], 6),
    box([0, 0, 30], [3, 50, 22]),
    // print unit 1 (red)
    box([28, 0, 0], [30, 50, 40]),
    cyl([43, 3, 46], 'y', 44, 6, 'red', { hub: true }),
    box([31, 0, 40], [6, 50, 3], 'dark'),
    // print unit 2 (blue)
    box([60, 0, 0], [30, 50, 40]),
    cyl([75, 3, 46], 'y', 44, 6, 'blue', { hub: true }),
    box([63, 0, 40], [6, 50, 3], 'dark'),
    // slotter
    box([92, 0, 0], [28, 50, 40]),
    cyl([106, 3, 46], 'y', 44, 2.4, 'dark'),
    ...[10, 24, 38].map((y) => cyl([106, y, 46], 'y', 2, 7, 'metal')),
    // delivery: printed + slotted blanks
    box([124, 4, 0], [40, 42, 22], 'dark'),
    stack([128, 8, 22], [32, 34, 1.4], 4),
    poly([[132, 14, 27.6], [140, 14, 27.6], [140, 24, 27.6], [132, 24, 27.6]], 'red'),
    poly([[143, 14, 27.6], [151, 14, 27.6], [151, 24, 27.6], [143, 24, 27.6]], 'blue'),
    line([128.6, 42, 27.6], [134, 42, 27.6]),
    line([154.6, 42, 27.6], [160.6, 42, 27.6]),
    label('RS4', [33, 50, 30], 'y', 12, 'ms-label-bold'),
    label('2-COLOUR', [64, 50, 22], 'y', 4.2),
    label('SLOTTER', [96, 50, 22], 'y', 4.2),
  ],
  diecut: [
    // feed table with board waiting to be punched
    box([-36, 10, 0], [32, 40, 28]),
    stack([-33, 13, 28], [26, 34, 1.4], 6),
    // heavy base
    box([0, 0, 0], [64, 60, 26], 'dark'),
    // rear side frame
    box([4, 0, 26], [56, 9, 52]),
    // bed with die board and steel cutting rules
    box([12, 9, 26], [40, 42, 7], 'metal'),
    poly([[14, 11, 33.2], [50, 11, 33.2], [50, 49, 33.2], [14, 49, 33.2]], 'kraft'),
    thin([18, 16, 33.5], [46, 16, 33.5], [46, 44, 33.5], [18, 44, 33.5], [18, 16, 33.5]),
    thin([18, 23, 33.5], [46, 23, 33.5]),
    thin([18, 37, 33.5], [46, 37, 33.5]),
    thin([27, 16, 33.5], [27, 44, 33.5]),
    thin([37, 16, 33.5], [37, 44, 33.5]),
    thin([29, 28, 33.5], [35, 28, 33.5], [35, 32, 33.5], [29, 32, 33.5], [29, 28, 33.5]),
    // platen and toggle links up to the crown
    line([18, 20, 62], [24, 20, 70], [18, 20, 78]),
    line([46, 20, 62], [40, 20, 70], [46, 20, 78]),
    box([12, 9, 54], [40, 42, 8], 'metal'),
    line([18, 40, 62], [24, 40, 70], [18, 40, 78]),
    line([46, 40, 62], [40, 40, 70], [46, 40, 78]),
    // front side frame pillars
    box([4, 53, 26], [6, 7, 52]),
    box([54, 53, 26], [6, 7, 52]),
    // crown
    box([0, 0, 78], [64, 60, 12]),
    // big flywheel on the drive side
    cyl([64, 26, 50], 'x', 6, 25, 'dark', { spokes: 6, hub: true }),
    cyl([70, 26, 50], 'x', 3, 6, 'metal'),
    // motor and belt
    box([76, 34, 0], [20, 20, 16], 'blue'),
    cyl([96, 44, 9], 'x', 3, 4, 'metal'),
    line([99, 44, 13], [70, 26, 75]),
    line([99, 44, 5], [70, 26, 25]),
    // punched blanks
    box([104, 8, 0], [36, 40, 16], 'dark'),
    stack([107, 11, 16], [30, 34, 1.4], 5),
    thin([111, 16, 23.1], [133, 16, 23.1], [133, 41, 23.1], [111, 41, 23.1], [111, 16, 23.1]),
    label('DIE PUNCHING', [6, 60, 17], 'y', 6, 'ms-label-bold ms-label-light'),
  ],
  stitcher: [
    box([0, 0, 0], [34, 34, 8], 'dark'),
    box([6, 12, 8], [10, 10, 54]),
    box([22, 16, 22], [76, 4, 4], 'metal'),
    box([34, 6, 26], [52, 24, 14], 'kraft'),
    thin([56, 18, 40.2], [62, 18, 40.2]),
    thin([66, 18, 40.2], [72, 18, 40.2]),
    box([6, 12, 62], [56, 10, 8]),
    box([52, 10, 44], [12, 14, 18], 'metal'),
    cyl([-8, 14, 54], 'y', 6, 9, 'kraft', { hub: true }),
    thin([-5, 20, 62], [20, 17, 72], [52, 17, 70]),
    label('STITCHER', [7, 22, 40], 'y', 3.4),
  ],
  tester: [
    box([0, 0, 0], [54, 40, 30]),
    cyl([24, 20, 30], 'z', 4, 14, 'metal'),
    poly([[10, 6, 34.2], [38, 6, 34.2], [38, 34, 34.2], [10, 34, 34.2]]),
    cyl([24, 20, 34.2], 'z', 8, 11, 'metal', { hub: true }),
    box([44, 16, 30], [5, 8, 16], 'dark'),
    cyl([46, 20, 58], 'x', 4, 13, 'body'),
    ...[0, 1, 2, 3, 4, 5, 6].map((k) => {
      const t = Math.PI * (0.15 + (k / 6) * 0.7)
      return thin([50.2, 20 - 10 * Math.cos(t), 58 + 10 * Math.sin(t)], [50.2, 20 - 12 * Math.cos(t), 58 + 12 * Math.sin(t)])
    }).flat(),
    line([50.3, 20, 58], [50.3, 26, 64]),
    cyl([14, 40, 15], 'y', 3, 9, 'dark', { spokes: 4 }),
    label('BURST TEST', [28, 40, 12], 'y', 3.4),
  ],
  truck: [
    box([0, 0, 6], [112, 44, 4], 'dark'),
    box([0, 0, 10], [80, 2, 30]),
    box([0, 0, 10], [2, 44, 30]),
    ...[
      [4, 4, 10], [28, 4, 10], [52, 4, 10],
      [4, 22, 10], [28, 22, 10], [52, 22, 10],
      [4, 4, 28], [28, 4, 28], [52, 4, 28],
      [4, 22, 28], [28, 22, 28],
    ].map((o) => [...box(o, [22, 17, 17], 'kraft'), ...thin([o[0] + 11, o[1], o[2] + 17.1], [o[0] + 11, o[1] + 17, o[2] + 17.1])]).flat(),
    box([78, 0, 10], [2, 44, 30]),
    box([0, 42, 10], [80, 2, 30]),
    box([84, 0, 10], [28, 44, 28]),
    poly([[112.1, 6, 26], [112.1, 38, 26], [112.1, 38, 36], [112.1, 6, 36]], 'dark', 'right'),
    poly([[90, 44.1, 26], [106, 44.1, 26], [106, 44.1, 36], [90, 44.1, 36]], 'dark', 'left'),
    cyl([20, 40, 7], 'y', 5, 8, 'dark', { hub: true }),
    cyl([98, 40, 7], 'y', 5, 8, 'dark', { hub: true }),
    label('DABAS', [14, 44, 30], 'y', 9, 'ms-label-bold'),
  ],
}

// ── render ───────────────────────────────────────────────────
const fmt = (pts) => pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')

function render(id) {
  const parts = SCENES[id] || []
  const all = []
  const groups = parts.map((part) => (Array.isArray(part) ? part : [part])).map((items) =>
    items.map((it) => {
      if (it.text) {
        const [x, y] = P(it.at)
        all.push([x, y])
        const m = it.face === 'y' ? `matrix(${C30} 0.5 0 1 ${x} ${y})` : `matrix(${C30} -0.5 0 1 ${x} ${y})`
        return { kind: 'text', ...it, transform: m }
      }
      const flat = it.flat || (it.pts || it.line).map(P)
      all.push(...flat)
      return { kind: it.line ? 'line' : 'poly', flat, fill: it.fill, cls: it.cls }
    }),
  )
  const xs = all.map((p) => p[0])
  const ys = all.map((p) => p[1])
  const pad = 6
  const vb = [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) - Math.min(...xs) + pad * 2, Math.max(...ys) - Math.min(...ys) + pad * 2]
  return { groups, vb }
}

const cache = {}

export default function MachineSketch({ id, className = '' }) {
  const { groups, vb } = (cache[id] ||= render(id))
  return (
    <svg viewBox={vb.map((v) => v.toFixed(1)).join(' ')} className={`machine-sketch ${className}`} strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      {/* ground shadow */}
      <ellipse cx={vb[0] + vb[2] / 2} cy={vb[1] + vb[3] - 10} rx={vb[2] * 0.42} ry={7} className="ms-shadow" />
      {groups.map((g, i) => (
        <g key={i} className="ms-part">
          {g.map((it, j) =>
            it.kind === 'text' ? (
              <text key={j} transform={it.transform} fontSize={it.size} className={`ms-label ${it.cls || ''}`}>
                {it.text}
              </text>
            ) : it.kind === 'line' ? (
              <polyline key={j} points={fmt(it.flat)} fill="none" className={it.cls || 'ms-line'} />
            ) : (
              <polygon key={j} points={fmt(it.flat)} fill={it.fill} className={it.cls || 'ms-face'} />
            ),
          )}
        </g>
      ))}
    </svg>
  )
}
