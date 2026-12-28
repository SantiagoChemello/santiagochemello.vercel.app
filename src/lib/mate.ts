// The mate, drawn in characters. The gourd is a solid of revolution, so turning it never
// changes its outline or its light: what each cell of text sees is worked out once per size,
// and a frame only has to look up the pattern at the new angle. The yerba is not round: it is
// piled up on one side, the "montañita", so the cells around the mouth look for it every frame.
// The bombilla, the thermos and the water are drawn over that, with a depth test.

type Point = [number, number]
type Plot = (
  X: number, Y: number, Z: number,
  NX: number, NY: number, NZ: number,
  lay: Layer, fixed: string | null, gain: number,
) => void
type Ease = (from: number, to: number) => number

/** Which color a cell takes. */
export const Layer = { body: 0, accent: 1, yerba: 2, water: 3, wet: 4 } as const
export type Layer = (typeof Layer)[keyof typeof Layer]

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
  /** Brighter, for when it stands in front of another drawing. */
  solid: boolean
}

export interface MateGrid {
  rows: number
  cols: number
  /** Character codes; 0 is empty. */
  chars: Uint8Array
  layers: Uint8Array
}

const RAMP = [...':;-=+*oxX#%@'].map((c) => c.charCodeAt(0))
const DRY = [...'+*xo%X#%'].map((c) => c.charCodeAt(0)) // from shade to light
const WET = [...':;~:;-'].map((c) => c.charCodeAt(0))
const TAU = Math.PI * 2
const TILT = { cos: Math.cos(0.4), sin: Math.sin(0.4) }
const WATERLINE = 0.76 // height of the wet yerba, where the water goes
const PEAK = 1.16 // nothing of the pile is higher than this

const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))

/** Height of the yerba. x points where the bombilla leans; the dry pile is behind it, on -z. */
function pile(x: number, z: number) {
  const back = -0.95 * z - 0.3 * x + 0.03 * Math.sin(x * 11)
  const dome = Math.max(0, 1 - ((x + 0.1) ** 2 + (z + 0.34) ** 2) / 0.36)
  return WATERLINE + smooth((back + 0.1) / 0.34) * (0.2 + 0.19 * dome)
}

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

const STEPS = 400
const OUTLINE = Float32Array.from({ length: STEPS + 1 }, (_, i) => radius(-1 + (2 * i) / STEPS))
const outline = (y: number) => {
  const t = ((Math.max(-1, Math.min(1, y)) + 1) / 2) * STEPS, i = Math.min(STEPS - 1, Math.floor(t))
  return OUTLINE[i] + (OUTLINE[i + 1] - OUTLINE[i]) * (t - i)
}

function shade(nx: number, ny: number, nz: number, gain: number, solid: boolean, dim = 1) {
  const l = Math.max(0, nx * -0.55 + ny * 0.45 + nz * 0.7)
  const v = Math.min(1, ((solid ? 0.34 : 0.2) + 0.72 * l * l + 0.1 * l) * gain) * dim
  return RAMP[Math.round(v * (RAMP.length - 1))]
}

interface View {
  kind: Uint8Array // 0 nothing, 1 gourd, 2 wet yerba
  depth: Float32Array
  angle: Float32Array
  reach: Float32Array // yerba: distance from the center. gourd: distance from the middle of the band
  plain: Uint8Array
  pattern: Uint8Array
  mouth: Sight[] // the cells that may see the pile
}

/** A line of sight over the mouth: its cell, where it is on the screen, and from and to what depth. */
interface Sight { k: number; X: number; Y: number; from: number; to: number }

/** What every cell sees of the gourd: one surface, the nearest. */
function look(rows: number, cols: number, S: number, floor: number, solid: boolean): View {
  const n = rows * cols, C = S / 0.6, { cos, sin } = TILT
  const v: View = {
    kind: new Uint8Array(n), depth: new Float32Array(n).fill(-99), angle: new Float32Array(n),
    reach: new Float32Array(n), plain: new Uint8Array(n), pattern: new Uint8Array(n), mouth: [],
  }
  const rim = OUTLINE[STEPS]
  for (let row = 0; row < rows; row++) {
    const Y = (floor - row - 0.5) / S - 1.09
    if (Y > 1.3 || Y < -1.4) continue
    for (let col = 0; col < cols; col++) {
      const X = (col + 0.5 - cols / 2) / C
      if (Math.abs(X) > 0.97) continue
      // Along the line of sight, from the viewer in.
      const height = (Z: number) => Y * cos + Z * sin
      const across = (Z: number) => Math.hypot(X, Z * cos - Y * sin)
      const gap = (Z: number) => across(Z) - outline(height(Z))
      const top = (1 - Y * cos) / sin // where that line drops below the rim
      const cup = across(top) < rim // it came in through the mouth
      let near = Math.min(top, 1.5), hit = NaN, yerba = false
      const stop = Math.max(-1.6, (-1 - Y * cos) / sin)
      while (near > stop) {
        const far = Math.max(stop, near - 0.04)
        const wall = cup ? gap(far) >= 0 : gap(far) < 0
        const ground = cup && height(far) <= WATERLINE
        if (wall || ground) {
          let a = near, b = far
          for (let i = 0; i < 7; i++) {
            const m = (a + b) / 2
            if ((cup ? gap(m) >= 0 : gap(m) < 0) || (cup && height(m) <= WATERLINE)) b = m
            else a = m
          }
          hit = b
          yerba = cup && height(b) <= WATERLINE && gap(b) < 0
          break
        }
        near = far
      }
      const k = row * cols + col
      // From outside the mouth, only what rises over the rim can be seen.
      const from = (PEAK - Y * cos) / sin, to = Math.max(Number.isNaN(hit) ? -9 : hit, cup ? (WATERLINE - Y * cos) / sin : top)
      const nearest = Math.max(to, Math.min(from, (Y * sin) / cos))
      if (from > to && across(nearest) < 0.72) v.mouth.push({ k, X, Y, from, to })
      if (Number.isNaN(hit)) continue
      const y = height(hit), z = hit * cos - Y * sin
      v.depth[k] = hit
      v.angle[k] = Math.atan2(z, X)
      if (yerba) {
        v.kind[k] = 2
        v.reach[k] = across(hit)
        continue
      }
      const joint = Math.abs(y - 0.72) < 0.06 // where the metal meets the gourd
      const slope = joint ? 0 : Math.max(-1.1, Math.min(1.1, (outline(y + 0.012) - outline(y - 0.012)) / 0.024)), q = 1 / Math.hypot(1, slope)
      const r = Math.hypot(X, z) || 1, nz0 = (z / r) * q, ny0 = -slope * q
      const side = cup ? -1 : 1
      const nx = (X / r) * q * side, ny = (ny0 * cos - nz0 * sin) * side, nz = (ny0 * sin + nz0 * cos) * side
      v.kind[k] = 1
      v.reach[k] = Math.abs((y + 0.02) / 0.4)
      v.plain[k] = shade(nx, ny, nz, y > 0.72 ? 1.9 : 0.8, solid, cup ? 0.35 : 1)
      v.pattern[k] = shade(nx, ny, nz, 1.6, solid)
    }
  }
  return v
}

// Stepped diamonds, after the woven "guarda pampa" pattern.
function onPattern(reach: number, angle: number) {
  if (reach >= 1) return false
  if (reach > 0.88) return true
  if (reach >= 0.76) return false
  const u = (angle / TAU) * 6, du = Math.abs(u - Math.floor(u) - 0.5) * 2
  return Math.floor(du * 4) / 4 + Math.floor((reach / 0.8) * 4) / 4 < 0.55
}

/** The same speck of yerba is always the same number, 0 to 1. */
const grain = (x: number, z: number) => Math.abs(Math.sin(Math.floor(x * 14) * 12.99 + Math.floor(z * 14) * 78.23) * 43758.5) % 1

function drawPile(view: View, turn: number, chars: Uint8Array, layers: Uint8Array, depth: Float32Array) {
  const { cos, sin } = TILT, ct = Math.cos(turn), st = Math.sin(turn)
  for (const { k, X, Y, from, to } of view.mouth) {
    let x = 0, z = 0
    const under = (Z: number) => {
      const y = Y * cos + Z * sin, deep = Z * cos - Y * sin
      if (Math.hypot(X, deep) > Math.min(0.72, outline(y))) return false
      x = X * ct - deep * st
      z = X * st + deep * ct
      return y < pile(x, z)
    }
    for (let near = from; near > to; near -= 0.05) {
      if (!under(near - 0.05)) continue
      let a = near, b = near - 0.05
      for (let i = 0; i < 5; i++) {
        const m = (a + b) / 2
        if (under(m)) b = m
        else a = m
      }
      if (b < to || !under(b)) break
      const h = pile(x, z), up = smooth((h - WATERLINE) / 0.1)
      if (up < 0.5) break // still wet down here
      // Lit from the upper left, like the gourd.
      const sx = (pile(x + 0.03, z) - h) / 0.03, sz = (pile(x, z + 0.03) - h) / 0.03, q = 1 / Math.hypot(sx, sz, 1)
      const nx = -(sx * ct + sz * st) * q, nz = -(sz * ct - sx * st) * q
      const light = 0.6 * q + 0.35 * nz - 0.6 * nx + 0.02 + (grain(x, z) - 0.5) * 0.5
      chars[k] = DRY[Math.max(0, Math.min(DRY.length - 1, Math.floor(light * DRY.length)))]
      layers[k] = Layer.yerba
      depth[k] = b
      break
    }
  }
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

const views = new Map<string, View>()

export function renderMate({ rows, turn, pour, solid }: MateFrame): MateGrid {
  const em = MATE_BOX.height / rows, cols = Math.round(MATE_BOX.width / (em * 0.6))
  const ease: Ease = (a, b) => {
    const t = Math.max(0, Math.min(1, (pour - a) / (b - a)))
    return t * t * (3 - 2 * t)
  }
  // While water is poured the view pulls back to make room for the thermos.
  const away = pour > 0 ? Math.round((ease(0, 0.17) - ease(0.83, 1)) * 40) / 40 : 0
  const S = (rows * (60 / 72) / 3.02) * (1 - 0.36 * away), C = S / 0.6
  const floor = rows - rows / 24, mid = cols / 2, n = rows * cols

  const key = `${rows} ${away} ${solid}`
  let view = views.get(key)
  if (!view) {
    if (views.size > 80) views.clear()
    views.set(key, (view = look(rows, cols, S, floor, solid)))
  }

  const chars = new Uint8Array(n), layers = new Uint8Array(n)
  const depth = view.depth.slice(), near = new Float32Array(n).fill(9)
  for (let k = 0; k < n; k++) {
    if (view.kind[k] === 1) {
      const accent = onPattern(view.reach[k], view.angle[k] + turn)
      chars[k] = accent ? view.pattern[k] : view.plain[k]
      layers[k] = accent ? Layer.accent : Layer.body
    } else if (view.kind[k] === 2) {
      const a = view.angle[k] + turn
      chars[k] = WET[Math.floor(grain(Math.cos(a) * view.reach[k], Math.sin(a) * view.reach[k]) * WET.length)]
      layers[k] = Layer.wet
    }
  }
  drawPile(view, turn, chars, layers, depth)

  // Everything else: the nearest point wins, and of one surface, the point nearest the cell's center.
  const plot: Plot = (X, Y, Z, NX, NY, NZ, lay, fixed, gain) => {
    const fx = mid + X * C, fy = floor - (Y + 1.09) * S
    const col = Math.floor(fx), row = Math.floor(fy)
    if (col < 0 || col >= cols || row < 0 || row >= rows) return
    const k = row * cols + col
    const off = Math.abs(fx - col - 0.5) + Math.abs(fy - row - 0.5)
    if (near[k] < 9 ? Z < depth[k] - 0.12 || (Z <= depth[k] + 0.12 && off >= near[k]) : Z <= depth[k]) return
    near[k] = off
    depth[k] = Z
    layers[k] = lay
    const sign = NZ < 0 ? -1 : 1
    chars[k] = fixed ? fixed.charCodeAt(0) : shade(NX * sign, NY * sign, NZ * sign, gain, solid)
  }

  // Bombilla.
  const ct = Math.cos(turn), st = Math.sin(turn), { cos: ca, sin: sa } = TILT
  const count = Math.ceil(S * 7)
  for (let j = 0; j <= count; j++) {
    const t = j / count, w = 1 - t
    const bx = w * w * 0.02 + 2 * w * t * 0.42 + t * t * 0.94
    const by = w * w * 0.7 + 2 * w * t * 1.86 + t * t * 1.94
    let tx = 2 * w * 0.4 + 2 * t * 0.52, ty = 2 * w * 1.16 + 2 * t * 0.08
    const m = Math.hypot(tx, ty)
    tx /= m
    ty /= m
    const rad = Math.max(t > 0.5 && t < 0.58 ? 0.1 : t > 0.9 ? 0.066 : 0.052, 0.85 / S)
    for (let i = 0; i < 32; i++) {
      const p = (i / 32) * TAU, c = Math.cos(p), z = Math.sin(p)
      const px = bx - ty * c * rad, py = by + tx * c * rad, pz = z * rad
      const Z0 = pz * ct - px * st, NZ0 = z * ct + ty * c * st
      const Z = py * sa + Z0 * ca, NZ = tx * c * sa + NZ0 * ca
      if (NZ < 0) continue
      plot(px * ct + pz * st, py * ca - Z0 * sa, Z, -ty * c * ct + z * st, tx * c * ca - NZ0 * sa, NZ, Layer.accent, null, 2.1)
    }
  }
  // Close pinholes in the straw.
  const straw = (k: number) => near[k] < 9
  for (let k = 1; k < n - 1; k++) {
    if (straw(k - 1) && !straw(k) && straw(k + 1)) {
      chars[k] = chars[k - 1]
      layers[k] = Layer.accent
    }
  }
  if (pour > 0) drawThermos(plot, ease, pour, S)
  return { rows, cols, chars, layers }
}
