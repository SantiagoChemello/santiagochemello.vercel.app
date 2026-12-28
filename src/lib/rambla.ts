import { fit, glyphs } from './glyphs'

const CELL = { w: 6.6, h: 11 }

const smooth = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Dusk over the river, in characters, in the gap between the contact text and the mate. */
export function drawRambla(canvas: HTMLCanvasElement, W: number, H: number, mate: { x: number; bottom: number }, seconds: number) {
  // On very wide screens the text and the mate keep away from the sides.
  const side = Math.max(0, (W - 2384) / 2), at = (share: number) => side + (W - side * 2) * share
  // The canvas only covers the part that is drawn on.
  const left = Math.floor(at(0.24) / CELL.w) * CELL.w, top = Math.floor((H * 0.665) / CELL.h - 12) * CELL.h
  if (canvas.style.left !== `${left}px`) Object.assign(canvas.style, { left: `${left}px`, width: `${W - left}px` })
  if (canvas.style.top !== `${top}px`) Object.assign(canvas.style, { top: `${top}px`, height: `${H - top}px` })
  fit(canvas, W - left, H - top, 1.5)
  const g = canvas.getContext('2d')
  if (!g || !W) return
  const k = canvas.width / (W - left)
  g.clearRect(0, 0, canvas.width, canvas.height)
  const orange = glyphs(CELL.h * k, '#FF7629'), sand = glyphs(CELL.h * k, '#D8D0C2')

  const horizon = Math.round((H * 0.665) / CELL.h), R = Math.min(118, W * 0.083)
  const sun = Math.min(at(0.528), mate.x - R - 26)

  for (let r = Math.max(0, Math.floor(horizon - R / CELL.h)); r < horizon; r++) {
    const dy = (horizon - r - 0.5) * CELL.h, half = Math.sqrt(Math.max(0, R * R - dy * dy))
    for (let c = Math.ceil((sun - half) / CELL.w); c * CELL.w < sun + half; c++) {
      const m = Math.hypot(c * CELL.w - sun, dy) / R
      const shade = Math.floor(m * m * 7 + 0.7 * Math.sin(seconds * 0.8 + r * 0.9) + 0.7)
      g.globalAlpha = 0.34 + 0.5 * (1 - dy / R)
      orange.draw(g, '@%#Xxo*+'.charCodeAt(Math.max(0, Math.min(7, shade))), (c * CELL.w - left) * k, (r * CELL.h - top) * k)
    }
  }

  // Rows of swell that open up toward the viewer, with the sun's trail down the middle.
  const last = Math.ceil(H / CELL.h)
  for (let r = horizon; r < last; r++) {
    const near = (r - horizon) / (last - horizon)
    for (let c = Math.floor(at(0.24) / CELL.w); c * CELL.w < W; c++) {
      const x = c * CELL.w
      const v = Math.sin(x * (0.055 - near * 0.032) + r * 2.1 + seconds * (0.5 + near * 0.5)) + Math.sin(x * 0.017 - r * 1.3 - seconds * 0.42)
      // Fades out before it reaches any text.
      const edge = smooth(at(0.24), at(0.46), x) * (r * CELL.h > mate.bottom - 40 ? 1 - smooth(mate.x - 130, mate.x - 12, x) : 1)
      if (edge < 0.04) continue
      const lit = Math.abs(x - sun) < R * (0.92 - near * 0.42) + Math.sin(r * 1.9 + seconds * 1.3) * 16
      if (r > horizon && v < (lit ? -0.25 : 0.55)) continue
      g.globalAlpha = (lit ? 0.72 - near * 0.42 : 0.34 - near * 0.16) * edge
      const code = r === horizon ? 45 : v > 1.35 ? 61 : v > 0.8 ? 126 : 45 // - = ~
      ;(lit ? orange : sand).draw(g, code, (x - left) * k, (r * CELL.h - top) * k)
    }
  }
  g.globalAlpha = 1
}
