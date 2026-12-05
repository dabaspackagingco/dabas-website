// Kraft-paper painter with no three.js dependency, so the main bundle can use it
// without pulling in the 3D engine.

const cache = new Map()

export function makeCanvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d', { willReadFrequently: true })]
}

/** Paints a kraft-paper liner: base tone, grain noise, fibres and faint flute "telegraphing". */
export function drawKraft(g, w, h) {
  g.fillStyle = '#b9824c'
  g.fillRect(0, 0, w, h)

  // soft blotches
  for (let i = 0; i < 26; i++) {
    const x = Math.random() * w
    const y = Math.random() * h
    const r = (0.08 + Math.random() * 0.25) * Math.max(w, h)
    const grd = g.createRadialGradient(x, y, 0, x, y, r)
    const dark = Math.random() < 0.5
    grd.addColorStop(0, dark ? 'rgba(90,50,15,0.10)' : 'rgba(235,190,130,0.10)')
    grd.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = grd
    g.fillRect(0, 0, w, h)
  }

  // grain
  const img = g.getImageData(0, 0, w, h)
  const d = img.data
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * 24
    d[i] += n
    d[i + 1] += n * 0.85
    d[i + 2] += n * 0.6
  }
  g.putImageData(img, 0, 0)

  // flutes showing through the liner (vertical, like a real box wall)
  const step = Math.max(6, Math.round(w / 90))
  for (let x = 0; x < w; x += step) {
    const grd = g.createLinearGradient(x, 0, x + step, 0)
    grd.addColorStop(0, 'rgba(255,225,180,0.05)')
    grd.addColorStop(0.5, 'rgba(60,30,5,0.07)')
    grd.addColorStop(1, 'rgba(255,225,180,0.05)')
    g.fillStyle = grd
    g.fillRect(x, 0, step, h)
  }

  // fibres
  const fibres = (w * h) / 160
  for (let i = 0; i < fibres; i++) {
    const light = Math.random() < 0.45
    g.strokeStyle = light ? `rgba(240,205,160,${Math.random() * 0.22})` : `rgba(70,38,12,${Math.random() * 0.2})`
    g.lineWidth = 0.4 + Math.random() * 0.9
    const x = Math.random() * w
    const y = Math.random() * h
    const a = Math.random() * Math.PI
    const l = 3 + Math.random() * 12
    g.beginPath()
    g.moveTo(x, y)
    g.quadraticCurveTo(x + Math.cos(a + 0.4) * l * 0.5, y + Math.sin(a + 0.4) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l)
    g.stroke()
  }
}

/** Kraft as a data URL for CSS backgrounds. */
export function getKraftDataURL(size = 256) {
  const key = `kraft-url-${size}`
  if (cache.has(key)) return cache.get(key)
  const [c, g] = makeCanvas(size, size)
  drawKraft(g, size, size)
  const url = c.toDataURL('image/jpeg', 0.85)
  cache.set(key, url)
  return url
}
