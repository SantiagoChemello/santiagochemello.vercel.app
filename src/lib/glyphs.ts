const FAMILY = "'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace"
const COLUMNS = 16

/** The font arrives late the first time: sheets drawn before that are thrown away. */
let ready = false
export const glyphsReady = document.fonts
  .load(`500 12px ${FAMILY}`)
  .catch(() => undefined)
  .then(() => { ready = true; sheets.clear() })

export interface Sheet {
  /** Draws one character with its cell's top left corner at x, y, in canvas pixels. */
  draw: (g: CanvasRenderingContext2D, code: number, x: number, y: number) => void
}

const sheets = new Map<string, Sheet>()

/** ASCII characters of one size and color, painted once and stamped from then on. */
export function glyphs(em: number, color: string): Sheet {
  const size = Math.round(em * 8) / 8, key = `${size} ${color} ${ready}`
  const known = sheets.get(key)
  if (known) return known
  if (sheets.size > 160) sheets.clear()

  const w = Math.ceil(size * 0.6) + 2, h = Math.ceil(size) + 2
  const canvas = document.createElement('canvas')
  canvas.width = w * COLUMNS
  canvas.height = h * 6
  const g = canvas.getContext('2d')
  if (g) {
    g.font = `500 ${size}px ${FAMILY}`
    g.fillStyle = color
    for (let code = 33; code < 127; code++) {
      const i = code - 32
      g.fillText(String.fromCharCode(code), (i % COLUMNS) * w + 1, Math.floor(i / COLUMNS) * h + 1 + size * 0.86)
    }
  }
  const sheet: Sheet = {
    draw(target, code, x, y) {
      const i = code - 32
      target.drawImage(canvas, (i % COLUMNS) * w, Math.floor(i / COLUMNS) * h, w, h, Math.round(x) - 1, Math.round(y) - 1, w, h)
    },
  }
  sheets.set(key, sheet)
  return sheet
}

/** Gives a canvas as many pixels as it shows, up to `most` times its size. Returns whether it changed. */
export function fit(canvas: HTMLCanvasElement, width: number, height: number, most = 2) {
  const dpr = Math.min(most, window.devicePixelRatio || 1)
  const w = Math.max(1, Math.round(width * dpr)), h = Math.max(1, Math.round(height * dpr))
  if (canvas.width === w && canvas.height === h) return false
  canvas.width = w
  canvas.height = h
  return true
}
