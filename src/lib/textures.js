import * as THREE from 'three'
import { drawKraft, makeCanvas as canvas } from './kraft'

// Procedural textures — no image assets needed. Everything is painted on canvas.

const cache = new Map()

function toTexture(c) {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

export function getKraftTexture() {
  if (cache.has('kraft')) return cache.get('kraft')
  const [c, g] = canvas(512, 512)
  drawKraft(g, 512, 512)
  const t = toTexture(c)
  cache.set('kraft', t)
  return t
}

/** The cut edge of the board: two liners with a sine-wave flute between them. */
export function getFluteTexture() {
  if (cache.has('flute')) return cache.get('flute')
  const w = 512
  const h = 64
  const [c, g] = canvas(w, h)
  g.fillStyle = '#5a3816'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#c8925c'
  g.fillRect(0, 0, w, 9)
  g.fillRect(0, h - 9, w, 9)
  g.strokeStyle = '#d8a26a'
  g.lineWidth = 5
  g.beginPath()
  for (let x = 0; x <= w; x++) {
    const y = h / 2 + Math.sin((x / w) * Math.PI * 2 * 14) * (h / 2 - 12)
    if (x === 0) g.moveTo(x, y)
    else g.lineTo(x, y)
  }
  g.stroke()
  const t = toTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  cache.set('flute', t)
  return t
}

// ── printed front panel ──────────────────────────────────────

function drawArrows(g, x, y, s) {
  for (let i = 0; i < 2; i++) {
    const ox = x + i * s * 0.55
    g.fillRect(ox + s * 0.17, y + s * 0.32, s * 0.12, s * 0.5)
    g.beginPath()
    g.moveTo(ox, y + s * 0.36)
    g.lineTo(ox + s * 0.23, y)
    g.lineTo(ox + s * 0.46, y + s * 0.36)
    g.closePath()
    g.fill()
  }
  g.fillRect(x - s * 0.04, y + s * 0.9, s * 1.08, s * 0.08)
}

function drawGlass(g, x, y, s) {
  g.lineWidth = s * 0.07
  g.beginPath()
  g.moveTo(x, y)
  g.lineTo(x + s * 0.6, y)
  g.quadraticCurveTo(x + s * 0.62, y + s * 0.5, x + s * 0.3, y + s * 0.55)
  g.quadraticCurveTo(x - s * 0.02, y + s * 0.5, x, y)
  g.fill()
  g.fillRect(x + s * 0.26, y + s * 0.5, s * 0.08, s * 0.35)
  g.fillRect(x + s * 0.1, y + s * 0.84, s * 0.4, s * 0.07)
  // crack
  g.save()
  g.globalCompositeOperation = 'destination-out'
  g.beginPath()
  g.moveTo(x + s * 0.3, y)
  g.lineTo(x + s * 0.22, y + s * 0.16)
  g.lineTo(x + s * 0.36, y + s * 0.26)
  g.lineTo(x + s * 0.27, y + s * 0.42)
  g.lineWidth = s * 0.04
  g.stroke()
  g.restore()
}

function drawCertificate(g, cx, cy, r) {
  g.lineWidth = r * 0.04
  g.beginPath()
  g.arc(cx, cy, r, 0, Math.PI * 2)
  g.stroke()
  g.beginPath()
  g.arc(cx, cy, r * 0.88, 0, Math.PI * 2)
  g.stroke()
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const lines = ["BOX MAKER'S", 'CERTIFICATE', '— — —', 'BURST 12 kg/cm²', 'SIZE LMT 2000 mm', 'GROSS WT 25 kg']
  lines.forEach((l, i) => {
    g.font = `${i < 2 ? 700 : 500} ${r * 0.13}px "Inter Tight Variable", Arial, sans-serif`
    g.fillText(l, cx, cy - r * 0.55 + i * r * 0.22)
  })
}

/** Front face artwork — flexo-style ink with worn edges, on kraft. `aspect` = width / height. */
export function getPrintTexture(aspect = 1.5) {
  const key = `print-${aspect.toFixed(2)}`
  if (cache.has(key)) return cache.get(key)
  const w = 1024
  const h = Math.round(w / aspect)
  const [c, g] = canvas(w, h)
  drawKraft(g, w, h)

  const [ic, ig] = canvas(w, h)
  ig.fillStyle = ig.strokeStyle = 'rgba(36,19,7,1)'
  ig.textAlign = 'center'
  ig.textBaseline = 'middle'
  ig.font = `800 ${h * 0.24}px "Inter Tight Variable", Arial, sans-serif`
  ig.fillText('DABAS', w / 2, h * 0.48)
  ig.font = `500 ${h * 0.05}px "Inter Tight Variable", Arial, sans-serif`
  ig.fillText('P A C K A G I N G   C O .', w / 2, h * 0.66)
  ig.fillRect(w * 0.3, h * 0.73, w * 0.4, h * 0.008)
  drawArrows(ig, w * 0.06, h * 0.07, h * 0.15)
  drawGlass(ig, w * 0.86, h * 0.08, h * 0.15)
  drawCertificate(ig, w * 0.87, h * 0.8, h * 0.13)
  ig.textAlign = 'left'
  ig.font = `500 ${h * 0.035}px "Inter Tight Variable", Arial, sans-serif`
  ig.fillText('THIS SIDE UP', w * 0.05, h * 0.3)
  ig.fillText('HANDLE WITH CARE · KEEP DRY', w * 0.05, h * 0.9)

  // wear: knock random specks out of the ink
  ig.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < 5000; i++) {
    ig.globalAlpha = Math.random() * 0.6
    ig.fillRect(Math.random() * w, Math.random() * h, Math.random() * 3, Math.random() * 3)
  }

  g.globalAlpha = 0.82
  g.drawImage(ic, 0, 0)
  g.globalAlpha = 1

  const t = toTexture(c)
  cache.set(key, t)
  return t
}
