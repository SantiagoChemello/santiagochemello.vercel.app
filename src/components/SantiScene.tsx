import { useEffect, useRef, useState } from 'react'
import { startDrift, STREAMS } from '../lib/drift'
import { fit, glyphs, glyphsReady } from '../lib/glyphs'
import { SCENE } from '../lib/scene'
import { useCopy } from '../lib/lang'
import { currentSeason, type Season } from '../lib/season'

interface Drawing { art: string[]; parts: string[] }

const DRAWINGS: Record<Season, () => Promise<{ default: Drawing }>> = {
  normal: () => import('../data/santi/normal.json'),
  halloween: () => import('../data/santi/halloween.json'),
  christmas: () => import('../data/santi/christmas.json'),
}

/** PARTS says which of these colors each part of the drawing takes. */
const INK = {
  hoodie: '#D8D0C2', skin: '#F2C9A1', hair: '#96705A', orange: '#FF7629', paper: '#F3F0E8',
  green: '#6FA35B', red: '#E24B3E', violet: '#9682CD', moon: '#CFC4A6', gold: '#FFD98A',
}
type Ink = keyof typeof INK
const PARTS: Record<string, Ink> = {
  h: 'hoodie', d: 'hoodie', s: 'skin', e: 'skin', f: 'skin', k: 'hair', p: 'orange',
  l: 'paper', t: 'paper', b: 'paper', w: 'paper', g: 'green', r: 'red', v: 'violet', m: 'moon', y: 'gold',
  1: 'orange', 2: 'gold', 3: 'red',
}
const MOVING = /[ef123y]/ // eyes, hands, tree lights, and whatever glows

/** Paints the drawing. What never moves is painted once; after that only the moving cells are. */
class Painter {
  private tap = 0
  private shut = false
  private beat = 1
  private moving: [row: number, col: number][] = []
  private canvas: HTMLCanvasElement
  private still = document.createElement('canvas')
  private drawing: Drawing
  private season: Season

  constructor(canvas: HTMLCanvasElement, drawing: Drawing, season: Season) {
    this.canvas = canvas
    this.drawing = drawing
    this.season = season
    drawing.parts.forEach((line, r) => [...line].forEach((part, c) => { if (MOVING.test(part)) this.moving.push([r, c]) }))
  }

  private cell(g: CanvasRenderingContext2D, r: number, c: number) {
    const { art, parts } = this.drawing, part = parts[r][c], ink = PARTS[part]
    let ch = art[r][c]
    if (part === 'e') ch = this.shut ? '-' : ' '
    else if (part === 'f') { if (ch !== ' ' && this.tap) ch = '*oxX#%'[(art[r].charCodeAt(c) + (c >> 1) + r + this.tap) % 6] }
    else if (part === '1' || part === '2' || part === '3') ch = (this.beat + Number(part)) % 3 ? '@' : '+'
    else if (part === 'y') ch = this.season === 'halloween' ? '@%#%@@'[(this.beat * 5 + (r >> 1)) % 6] : (this.beat + r + c) % 4 ? '@' : '*'
    if (ch === ' ' || !ink) return
    const w = this.canvas.width / SCENE.cols, h = this.canvas.height / SCENE.rows
    glyphs(h, INK[ink]).draw(g, ch.charCodeAt(0), c * w, r * h)
  }

  /** Everything that stays still goes to a canvas of its own, to lay it back under what moves. */
  paint() {
    const { width, height } = this.canvas, g = this.canvas.getContext('2d'), s = this.still.getContext('2d')
    if (!g || !s) return
    this.still.width = width
    this.still.height = height
    const moves = new Set(this.moving.map(([r, c]) => r * SCENE.cols + c))
    for (let r = 0; r < SCENE.rows; r++) for (let c = 0; c < SCENE.cols; c++) if (!moves.has(r * SCENE.cols + c)) this.cell(s, r, c)
    g.clearRect(0, 0, width, height)
    g.drawImage(this.still, 0, 0)
    for (const [r, c] of this.moving) this.cell(g, r, c)
  }

  private repaint() {
    const g = this.canvas.getContext('2d')
    if (!g) return
    const w = this.canvas.width / SCENE.cols, h = this.canvas.height / SCENE.rows
    g.save()
    g.beginPath()
    // Characters such as @ hang below their cell, so what gets wiped is a little larger than the cell.
    for (const [r, c] of this.moving) g.rect(Math.floor(c * w) - 1, Math.floor(r * h) - 1, Math.ceil(w) + 3, Math.ceil(h * 1.25) + 2)
    g.clip()
    g.clearRect(0, 0, this.canvas.width, this.canvas.height)
    g.drawImage(this.still, 0, 0)
    for (const [r, c] of this.moving) this.cell(g, r, c)
    g.restore()
  }

  start() {
    let n = 0
    const timer = setInterval(() => {
      n++
      const before = `${this.tap} ${this.shut} ${this.beat}`
      // Types in bursts, blinks now and then.
      this.tap = n % 46 < 30 ? 1 + (n % 7) : 0
      this.shut = n % 38 === 0 || n % 38 === 1
      this.beat = Math.floor(n / (this.season === 'halloween' ? 2 : 6))
      if (before !== `${this.tap} ${this.shut} ${this.beat}`) this.repaint()
    }, 110)
    return () => clearInterval(timer)
  }
}

/** Santi at his desk, in characters. Dresses up for Halloween and Christmas on its own. */
export function SantiScene() {
  const [season] = useState(() => currentSeason())
  const { t } = useCopy()
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = box.current, canvas = el?.querySelector('canvas')
    if (!el || !canvas) return
    let cancelled = false, visible = false
    let painter: Painter | null = null
    let stops: (() => void)[] = []
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const stop = () => {
      stops.forEach((s) => s())
      stops = []
    }
    // Everything rests while the drawing is out of sight.
    const run = () => {
      stop()
      if (motion.matches || !painter || !visible) return
      stops = [painter.start(), startDrift([...el.querySelectorAll<HTMLElement>('[data-symbol]')], STREAMS[season])]
    }
    const resize = new ResizeObserver(() => { if (fit(canvas, el.clientWidth, el.clientHeight)) painter?.paint() })
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      run()
    })
    resize.observe(el)
    sight.observe(el)
    motion.addEventListener('change', run)
    Promise.all([DRAWINGS[season](), glyphsReady]).then(([{ default: drawing }]) => {
      if (cancelled) return
      fit(canvas, el.clientWidth, el.clientHeight)
      painter = new Painter(canvas, drawing, season)
      painter.paint()
      run()
    })
    return () => {
      cancelled = true
      resize.disconnect()
      sight.disconnect()
      motion.removeEventListener('change', run)
      stop()
    }
  }, [season])

  return (
    <div className="@container bg-navy">
      <div
        ref={box}
        role="img"
        aria-label={t.scene[season]}
        className="ascii relative overflow-hidden"
        style={{ fontSize: `${100 / (SCENE.cols * 0.6)}cqw`, height: `${SCENE.rows}em` }}
      >
        <canvas aria-hidden className="absolute inset-0 size-full" />
        {STREAMS[season].map((_, i) => (
          <span
            key={i}
            data-symbol
            aria-hidden
            className="pointer-events-none absolute top-0 left-0 whitespace-pre opacity-0 will-change-transform [text-shadow:0_0_4px_#172A43,0_0_4px_#172A43,0_0_4px_#172A43]"
          />
        ))}
      </div>
    </div>
  )
}
