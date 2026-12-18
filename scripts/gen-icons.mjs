// Génère les icônes PNG de la PWA sans dépendance externe.
// Encodage PNG minimal (RGBA 8-bit, sans interlace) + dessin vectoriel maison.
import { deflateSync } from 'node:zlib'
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ICON_DIR = join(__dirname, '..', 'public', 'icons')
mkdirSync(ICON_DIR, { recursive: true })

/* ------------------------------------------------------------------ */
/* Encodage PNG                                                        */
/* ------------------------------------------------------------------ */

const CRC_TABLE = (() => {
  const table = new Int32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c
  }
  return table
})()

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const typeBuf = Buffer.from(type, 'ascii')
  const body = Buffer.concat([typeBuf, data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body), 0)
  return Buffer.concat([len, body, crc])
}

function encodePNG(size, rgba) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // color type RGBA
  ihdr[10] = 0
  ihdr[11] = 0
  ihdr[12] = 0

  // Chaque ligne est préfixée par un octet de filtre (0 = None)
  const raw = Buffer.alloc(size * (size * 4 + 1))
  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1)
    raw[rowStart] = 0 // filtre None
    rgba.copy(raw, rowStart + 1, y * size * 4, (y + 1) * size * 4)
  }

  const idat = deflateSync(raw, { level: 9 })
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))])
}

/* ------------------------------------------------------------------ */
/* Primitives de dessin                                                */
/* ------------------------------------------------------------------ */

function createCanvas(size) {
  return Buffer.alloc(size * size * 4) // RGBA transparent
}

function blend(buf, size, x, y, [r, g, b, a = 255]) {
  if (x < 0 || y < 0 || x >= size || y >= size) return
  const i = (y * size + x) * 4
  const sa = a / 255
  const ia = 1 - sa
  buf[i] = Math.round(r * sa + buf[i] * ia)
  buf[i + 1] = Math.round(g * sa + buf[i + 1] * ia)
  buf[i + 2] = Math.round(b * sa + buf[i + 2] * ia)
  buf[i + 3] = Math.min(255, Math.round(a + buf[i + 3] * ia))
}

function isInsideRoundedRect(px, py, x, y, w, h, r) {
  const cx = px + 0.5
  const cy = py + 0.5
  if (cx < x || cy < y || cx > x + w || cy > y + h) return false
  const r2 = Math.min(r, w / 2, h / 2)
  const nearestX = Math.min(Math.max(cx, x + r2), x + w - r2)
  const nearestY = Math.min(Math.max(cy, y + r2), y + h - r2)
  if (cx >= x + r2 && cx <= x + w - r2) return true
  if (cy >= y + r2 && cy <= y + h - r2) return true
  return (cx - nearestX) ** 2 + (cy - nearestY) ** 2 <= r2 * r2
}

function fillRoundedRect(buf, size, x, y, w, h, r, color) {
  for (let py = Math.floor(y); py < Math.ceil(y + h); py++) {
    for (let px = Math.floor(x); px < Math.ceil(x + w); px++) {
      if (isInsideRoundedRect(px, py, x, y, w, h, r)) blend(buf, size, px, py, color)
    }
  }
}

function fillCircle(buf, size, cx, cy, r, color) {
  for (let py = Math.floor(cy - r); py <= Math.ceil(cy + r); py++) {
    for (let px = Math.floor(cx - r); px <= Math.ceil(cx + r); px++) {
      const dx = px + 0.5 - cx
      const dy = py + 0.5 - cy
      if (dx * dx + dy * dy <= r * r) blend(buf, size, px, py, color)
    }
  }
}

/* ------------------------------------------------------------------ */
/* Logo TriFleet                                                       */
/* ------------------------------------------------------------------ */

const C = {
  bg: [15, 23, 42, 255], // slate-900 #0f172a
  amber: [245, 158, 11, 255], // #f59e0b
  cyan: [34, 211, 238, 255], // #22d3ee
  light: [226, 232, 240, 255], // slate-200
  dark: [15, 23, 42, 255]
}

function drawIcon(size, { maskable = false, rounded = true } = {}) {
  const buf = createCanvas(size)

  // Fond
  if (rounded && !maskable) {
    fillRoundedRect(buf, size, 0, 0, size, size, size * 0.22, C.bg)
  } else {
    fillRoundedRect(buf, size, 0, 0, size, size, 0, C.bg)
  }

  // Zone de contenu : réduite pour la safe-zone maskable (~80 % centré)
  const pad = maskable ? size * 0.2 : size * 0.06
  const inner = size - pad * 2
  const X = (u) => pad + u * inner
  const Y = (u) => pad + u * inner
  const L = (u) => u * inner

  // Caisse cargo (bandeau ambre)
  fillRoundedRect(buf, size, X(0.06), Y(0.08), L(0.88), L(0.44), L(0.09), C.amber)

  // Châssis / cadre (barre cyan)
  fillRoundedRect(buf, size, X(0.16), Y(0.56), L(0.68), L(0.08), L(0.04), C.cyan)

  // Roues avant (paires) + roue arrière
  const wheelR = L(0.13)
  fillCircle(buf, size, X(0.24), Y(0.78), wheelR, C.light)
  fillCircle(buf, size, X(0.76), Y(0.78), wheelR, C.light)
  fillCircle(buf, size, X(0.24), Y(0.78), wheelR * 0.42, C.dark)
  fillCircle(buf, size, X(0.76), Y(0.78), wheelR * 0.42, C.dark)

  return buf
}

/* ------------------------------------------------------------------ */
/* Écriture des fichiers                                               */
/* ------------------------------------------------------------------ */

function writeIcon(name, size, opts) {
  const buf = drawIcon(size, opts)
  writeFileSync(join(ICON_DIR, name), encodePNG(size, buf))
  console.log(`  ✓ ${name} (${size}x${size})`)
}

console.log('Génération des icônes TriFleet...')
writeIcon('icon-192.png', 192, { rounded: true })
writeIcon('icon-512.png', 512, { rounded: true })
writeIcon('icon-maskable-512.png', 512, { maskable: true })
writeIcon('apple-touch-icon.png', 180, { rounded: false })
console.log('Icônes générées dans public/icons/')
