const FONT = "500 11px 'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace"
const CELL = { w: 6.6, h: 11 }

const smooth = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Dusk over the river, in characters, in the gap between the contact text and the mate. */
export function drawRambla(canvas: HTMLCanvasElement, mate: { x: number; bottom: number }, seconds: number) {
  const W = canvas.offsetWidth, H = canvas.offsetHeight, dpr = Math.min(2, window.devicePixelRatio || 1)
  const g = canvas.getContext('2d')
  if (!g || !W) return
  const w = Math.round(W * dpr), h = Math.round(H * dpr)
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.clearRect(0, 0, W, H)
  g.font = FONT
  g.textBaseline = 'top'

  const horizon = Math.round((H * 0.665) / CELL.h), R = Math.min(118, W * 0.083)
  const sun = Math.min(W * 0.528, mate.x - R - 26)

  g.fillStyle = '#FF7629'
  for (let r = Math.max(0, Math.floor(horizon - R / CELL.h)); r < horizon; r++) {
    const dy = (horizon - r - 0.5) * CELL.h, half = Math.sqrt(Math.max(0, R * R - dy * dy))
    for (let c = Math.ceil((sun - half) / CELL.w); c * CELL.w < sun + half; c++) {
      const m = Math.hypot(c * CELL.w - sun, dy) / R
      const shade = Math.floor(m * m * 7 + 0.7 * Math.sin(seconds * 0.8 + r * 0.9) + 0.7)
      g.globalAlpha = 0.34 + 0.5 * (1 - dy / R)
      g.fillText('@%#Xxo*+'[Math.max(0, Math.min(7, shade))], c * CELL.w, r * CELL.h)
    }
  }

  // Rows of swell that open up toward the viewer, with the sun's trail down the middle.
  const last = Math.ceil(H / CELL.h)
  for (let r = horizon; r < last; r++) {
    const near = (r - horizon) / (last - horizon)
    for (let c = Math.floor((W * 0.24) / CELL.w); c * CELL.w < W; c++) {
      const x = c * CELL.w
      const v = Math.sin(x * (0.055 - near * 0.032) + r * 2.1 + seconds * (0.5 + near * 0.5)) + Math.sin(x * 0.017 - r * 1.3 - seconds * 0.42)
      // Fades out before it reaches any text.
      const edge = smooth(W * 0.24, W * 0.46, x) * (r * CELL.h > mate.bottom - 40 ? 1 - smooth(mate.x - 130, mate.x - 12, x) : 1)
      if (edge < 0.04) continue
      const lit = Math.abs(x - sun) < R * (0.92 - near * 0.42) + Math.sin(r * 1.9 + seconds * 1.3) * 16
      if (r > horizon && v < (lit ? -0.25 : 0.55)) continue
      g.fillStyle = lit ? '#FF7629' : '#D8D0C2'
      g.globalAlpha = (lit ? 0.72 - near * 0.42 : 0.34 - near * 0.16) * edge
      g.fillText(r === horizon ? '-' : v > 1.35 ? '=' : v > 0.8 ? '~' : '-', x, r * CELL.h)
    }
  }
  g.globalAlpha = 1
}
