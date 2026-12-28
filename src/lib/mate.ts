// The mate, drawn in characters: a small software renderer that samples a gourd,
// its yerba, the bombilla and, while pouring, a thermos, into a grid of text.

type Point = [number, number]
type Layer = 0 | 1 | 2 | 3 // gourd, accent, yerba, water
type Plot = (
  X: number, Y: number, Z: number,
  NX: number, NY: number, NZ: number,
  lay: Layer, fixed: string | null, gain: number,
) => void
type Ease = (from: number, to: number) => number

/** Size of the drawing before scaling, in CSS pixels. */
export const MATE_BOX = { width: 497, height: 648 }
/** Width over height of the window around it, title bar included, at its largest. */
export const MATE_WINDOW_RATIO = 410 / 575
/** Height of one model unit inside that box. */
export const MATE_UNIT = 178.8
/** Where the bottom of the gourd falls inside that box. */
export const MATE_FLOOR = 621

export interface MateFrame {
  /** Rows of text; more rows, finer drawing. */
  rows: number
  /** Turn around the vertical axis, in radians. */
  turn: number
  /** 0 when idle, 0 to 1 while water is being poured. */
  pour: number
  /** Fill in behind the mate, for when it stands in front of another drawing. */
  solid: boolean
}

export interface MateText { fontSize: number; back: string; body: string; accent: string; yerba: string; water: string }

const RAMP = ':;-=+*oxX#%@'

// Gourd outline: [height, radius], bottom to top. The last points are the metal rim.
function radius(y: number): number {
  const p: Point[] = [[-1, 0.34], [-0.9, 0.58], [-0.7, 0.8], [-0.4, 0.94], [-0.1, 0.96], [0.2, 0.87], [0.5, 0.71], [0.7, 0.63], [0.74, 0.7], [0.86, 0.71], [1, 0.77]]
  let i = 0
  while (i < p.length - 2 && y > p[i + 1][0]) i++
  const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]
  const t = (y - b[0]) / (c[0] - b[0])
  if (y >= 0.7) return b[1] + (c[1] - b[1]) * t
  const h = c[0] - b[0]
  const m0 = i === 0 ? (c[1] - b[1]) / h : (c[1] - a[1]) / (c[0] - a[0])
  const m1 = y > 0.5 ? (c[1] - b[1]) / h : (d[1] - b[1]) / (d[0] - b[0])
  const t2 = t * t, t3 = t2 * t
  return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * h * m0 + (3 * t2 - 2 * t3) * c[1] + (t3 - t2) * h * m1
}

function drawThermos(plot: Plot, ease: Ease, pour: number, S: number) {
  const here = ease(0.04, 0.24) - ease(0.76, 0.95), tip = ease(0.2, 0.32) - ease(0.7, 0.8)
  // Mouth of the thermos, and the direction from the mouth back to its base.
  const mx = -0.22 - (1 - here) * 2.4, my = 1.72 + (1 - here) * 1.1 + (1 - tip) * 0.32
  const turn = 3.5 + (2.42 - 3.5) * tip
  const ax = Math.cos(turn), ay = Math.sin(turn)
  const px = ay, py = -ax
  const wide = (t: number) => (t < 0.2 ? 0.15 : t < 0.42 ? 0.15 + (t - 0.2) * 1.05 : 0.38)
  const nt = Math.ceil(2.1 * S * 2.6)
  for (let i = 0; i <= nt; i++) {
    const t = (i / nt) * 2.1, w = wide(t)
    const band = (t > 0.44 && t < 0.54) || t > 1.98
    for (let j = 0; j <= 90; j++) {
      const f = (j / 90) * Math.PI, c = Math.cos(f), z = Math.sin(f)
      plot(mx + ax * t + px * c * w, my + ay * t + py * c * w, 3 + z * w, px * c, py * c, z, band ? 1 : 0, null, band ? 1.6 : 1.25)
    }
  }
  // Handle, on the upper side.
  const up = py > 0 ? 1 : -1
  for (let i = 0; i <= 160; i++) {
    const f = (i / 160) * Math.PI, t = 1.22 - Math.cos(f) * 0.5, o = 0.36 + Math.sin(f) * 0.26
    for (let j = -4; j <= 4; j++) {
      const q = o + j * 0.012
      plot(mx + ax * t + px * up * q, my + ay * t + py * up * q, 3, 0, 0.4, 0.9, 0, null, 1)
    }
  }
  // Water: starts at the mouth, falls to the yerba, then the tail falls away.
  const land = 0.74, k = Math.floor(performance.now() / 45)
  const head = my - (my - land) * ease(0.3, 0.38), tail = my - (my - land) * ease(0.68, 0.75)
  if (pour > 0.3 && pour < 0.75) {
    for (let y = tail; y >= head; y -= 0.4 / S) {
      const n = Math.floor(y * S)
      const x = mx + 0.05 * (my - y)
      for (let j = -3; j <= 3; j++) plot(x + (j * 0.45) / S, y, 5, 0, 0, 1, 3, '%|#!%i|'[Math.abs(n * 3 + j - k * 2) % 7], 1)
    }
    if (head <= land + 0.02) for (let j = -5; j <= 5; j++) {
      if ((j * 7 + k) % 3) plot(mx + 0.05 + (j * 0.62) / S, land - 0.02 + (((j * 5 + k) % 3) * 0.7) / S, 5, 0, 0, 1, 3, "~*'"[Math.abs(j + k) % 3], 1)
    }
  }
  // Steam.
  const warm = ease(0.42, 0.52) - ease(0.88, 0.99)
  if (warm > 0.05) for (let i = 0; i < 16; i++) {
    const g = (performance.now() / 1700 + i * 0.137) % 1
    if (g > warm) continue
    const x = 0.1 + ((i * 0.37) % 0.5) + Math.sin(g * 7 + i) * 0.07
    plot(x, 1.12 + g * 0.95, 4, 0, 0, 1, 3, g < 0.4 ? '~' : g < 0.75 ? "'" : '.', 1)
  }
}

export function renderMate({ rows, turn, pour, solid }: MateFrame): MateText {
  const em = MATE_BOX.height / rows
  const pad = rows / 24 // clear rows under the gourd
  const ease: Ease = (a, b) => {
    const t = Math.max(0, Math.min(1, (pour - a) / (b - a)))
    return t * t * (3 - 2 * t)
  }
  // While water is poured the view pulls back to make room for the thermos.
  const away = pour > 0 ? ease(0, 0.17) - ease(0.83, 1) : 0
  const S = (rows * (60 / 72) / 3.02) * (1 - 0.36 * away), C = S / 0.6
  const cols = Math.round(MATE_BOX.width / (em * 0.6)), mid = cols / 2
  const n = rows * cols
  const depth = new Float32Array(n).fill(-99)
  const near = new Float32Array(n).fill(9)
  const layer = new Uint8Array(n)
  const chars: string[] = new Array(n).fill(' ')
  const ct = Math.cos(turn), st = Math.sin(turn)
  const ca = Math.cos(0.4), sa = Math.sin(0.4)

  // Each cell keeps the sample nearest its center, which holds the picture steady as it turns.
  const plot: Plot = (X, Y, Z, NX, NY, NZ, lay, fixed, gain) => {
    const fx = mid + X * C, fy = rows - pad - (Y + 1.09) * S
    const col = Math.floor(fx), row = Math.floor(fy)
    if (col < 0 || col >= cols || row < 0 || row >= rows) return
    const k = row * cols + col
    const off = Math.abs(fx - col - 0.5) + Math.abs(fy - row - 0.5)
    if (Z < depth[k] - 0.12 || (Z <= depth[k] + 0.12 && off >= near[k])) return
    near[k] = off
    depth[k] = Z
    layer[k] = lay
    if (fixed) { chars[k] = fixed; return }
    const inner = NZ < 0, sign = inner ? -1 : 1
    let l = Math.max(0, sign * (NX * -0.55 + NY * 0.45 + NZ * 0.7))
    l = Math.min(1, ((solid ? 0.34 : 0.2) + 0.72 * l * l + 0.1 * l) * gain)
    if (inner && lay === 0) l *= 0.35
    chars[k] = RAMP[Math.max(0, Math.min(RAMP.length - 1, Math.round(l * (RAMP.length - 1))))]
  }
  // Turns a point of the mate, tilts it toward the viewer and plots it.
  const put: Plot = (x, y, z, nx, ny, nz, lay, fixed, gain) => {
    const X = x * ct + z * st, Z0 = z * ct - x * st
    const NX = nx * ct + nz * st, NZ0 = nz * ct - nx * st
    plot(X, y * ca - Z0 * sa, y * sa + Z0 * ca, NX, ny * ca - NZ0 * sa, ny * sa + NZ0 * ca, lay, fixed, gain)
  }

    const TAU = Math.PI * 2
  const nt = Math.ceil(TAU * C * 1.5), ny = Math.ceil(2 * S * 2.4)
  for (let j = 0; j <= ny; j++) {
    const y = -1 + (2 * j) / ny
    const r = radius(y)
    const e = 0.012
    const dr = (radius(Math.min(1, y + e)) - radius(Math.max(-1, y - e))) / (2 * e)
    const q = 1 / Math.hypot(1, dr)
    const v = (y + 0.02) / 0.4
    const av = Math.abs(v)
    for (let i = 0; i < nt; i++) {
      const th = (i / nt) * TAU, c = Math.cos(th), s = Math.sin(th)
      // Stepped diamonds, after the woven "guarda pampa" pattern.
      let lay: Layer = 0
      if (av < 1) {
        const u = (th / TAU) * 6
        const du = Math.abs(u - Math.floor(u) - 0.5) * 2
        const step = Math.floor(du * 4) / 4 + Math.floor((av / 0.8) * 4) / 4
        if (av > 0.88 || (av < 0.76 && step < 0.55)) lay = 1
      }
      put(r * c, y, r * s, q * c, -dr * q, q * s, lay, null, y > 0.72 ? 1.9 : lay ? 1.6 : 0.8)
    }
  }
  // Yerba, level with the inside of the rim.
  const grain = '*+x%;o'
  const nr = Math.ceil(C * 1.6)
  for (let a = -nr; a <= nr; a++) for (let b = -nr; b <= nr; b++) {
    const x = (a / nr) * 0.68, z = (b / nr) * 0.68
    if (x * x + z * z > 0.46) continue
    const h = Math.abs(Math.sin(Math.floor(x * 14) * 12.99 + Math.floor(z * 14) * 78.23) * 43758.5)
    put(x, 0.86 + 0.05 * x, z, 0, 1, 0, 2, grain[Math.floor((h % 1) * grain.length)], 1)
  }
  // Bombilla.
  const nb = Math.ceil(S * 5)
  for (let j = 0; j <= nb; j++) {
    const t = j / nb, w = 1 - t
    const bx = w * w * 0.02 + 2 * w * t * 0.42 + t * t * 0.94
    const by = w * w * 0.7 + 2 * w * t * 1.86 + t * t * 1.94
    let tx = 2 * w * 0.4 + 2 * t * 0.52, ty = 2 * w * 1.16 + 2 * t * 0.08
    const m = Math.hypot(tx, ty); tx /= m; ty /= m
    const rad = Math.max(t > 0.5 && t < 0.58 ? 0.1 : t > 0.9 ? 0.066 : 0.052, 0.85 / S)
    for (let i = 0; i < 28; i++) {
      const p = (i / 28) * TAU, c = Math.cos(p), s = Math.sin(p)
      put(bx - ty * c * rad, by + tx * c * rad, s * rad, -ty * c, tx * c, s, 1, null, 2.1)
    }
  }
  if (pour > 0) drawThermos(plot, ease, pour, S)

  const text = ['', '', '', '']
  let back = ''
  const on = (k: number) => k >= 0 && k < n && chars[k] !== ' '
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const k = r * cols + c
      for (let i = 0; i < 4; i++) text[i] += layer[k] === i ? chars[k] : ' '
      if (solid) back += on(k) || on(k - 1) || on(k + 1) || on(k - 2) || on(k + 2) || on(k - cols) || on(k + cols) ? '\u2588' : ' '
    }
    if (r < rows - 1) {
      for (let i = 0; i < 4; i++) text[i] += '\n'
      back += '\n'
    }
  }
  return { fontSize: em, back, body: text[0], accent: text[1], yerba: text[2], water: pour > 0 ? text[3] : '' }
}
