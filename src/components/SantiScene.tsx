import { useEffect, useRef, useState } from 'react'
import { startDrift, STREAMS } from '../lib/drift'
import { SCENE } from '../lib/scene'
import { currentSeason, type Season } from '../lib/season'

interface Drawing { art: string[]; parts: string[] }

const DRAWINGS: Record<Season, () => Promise<{ default: Drawing }>> = {
  normal: () => import('../data/santi/normal.json'),
  halloween: () => import('../data/santi/halloween.json'),
  christmas: () => import('../data/santi/christmas.json'),
}
const LABEL: Record<Season, string> = {
  normal: '',
  halloween: ', wearing a witch hat beside a carved pumpkin, under a full moon',
  christmas: ', wearing a Santa hat in front of a Christmas tree',
}

/** Each layer is one color. PARTS says which layer each part of the drawing belongs to. */
const INK = {
  hoodie: '#D8D0C2', skin: '#F2C9A1', hair: '#96705A', orange: '#FF7629', paper: '#F3F0E8',
  green: '#6FA35B', red: '#E24B3E', violet: '#9682CD', moon: '#CFC4A6', gold: '#FFD98A',
}
type Ink = keyof typeof INK
const INKS = Object.keys(INK) as Ink[]
const PARTS: Record<string, Ink> = {
  h: 'hoodie', d: 'hoodie', s: 'skin', e: 'skin', f: 'skin', k: 'hair', p: 'orange',
  l: 'paper', t: 'paper', b: 'paper', w: 'paper', g: 'green', r: 'red', v: 'violet', m: 'moon', y: 'gold',
  1: 'orange', 2: 'gold', 3: 'red',
}
const MOVING = /[ef123y]/ // eyes, hands, tree lights, and whatever glows

function animateDrawing(layers: Record<Ink, HTMLPreElement>, { art, parts }: Drawing, season: Season) {
  let tap = 0, shut = false, beat = 1
  const still: Record<string, string>[] = []
  const row = (r: number) => {
    const out = Object.fromEntries(INKS.map((i) => [i, '']))
    for (let c = 0; c < art[r].length; c++) {
      const part = parts[r][c]
      let ch = art[r][c]
      if (part === 'e') ch = shut ? '-' : ' '
      else if (part === 'f') { if (ch !== ' ' && tap) ch = '*oxX#%'[(art[r].charCodeAt(c) + (c >> 1) + r + tap) % 6] }
      else if (part === '1' || part === '2' || part === '3') ch = (beat + Number(part)) % 3 ? '@' : '+'
      else if (part === 'y') ch = season === 'halloween' ? '@%#%@@'[(beat * 5 + (r >> 1)) % 6] : (beat + r + c) % 4 ? '@' : '*'
      for (const ink of INKS) out[ink] += PARTS[part] === ink ? ch : ' '
    }
    return out
  }
  const draw = () => {
    const rows = art.map((_, r) => (MOVING.test(parts[r]) ? row(r) : (still[r] ??= row(r))))
    for (const ink of INKS) {
      const text = rows.map((o) => o[ink]).join('\n')
      if (layers[ink].textContent !== text) layers[ink].textContent = text
    }
  }
  draw()
  return {
    start() {
      let n = 0
      const timer = setInterval(() => {
        n++
        // Types in bursts, blinks now and then.
        tap = n % 46 < 30 ? 1 + (n % 7) : 0
        shut = n % 38 === 0 || n % 38 === 1
        beat = Math.floor(n / (season === 'halloween' ? 2 : 6))
        draw()
      }, 110)
      return () => {
        clearInterval(timer)
        tap = 0; shut = false; beat = 1
        draw()
      }
    },
  }
}

/** Santi at his desk, in characters. Dresses up for Halloween and Christmas on its own. */
export function SantiScene() {
  const [season] = useState(() => currentSeason())
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = box.current
    if (!el) return
    let cancelled = false
    let stops: (() => void)[] = []
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let drawing: ReturnType<typeof animateDrawing> | null = null
    const run = () => {
      stops.forEach((stop) => stop())
      stops = []
      if (motion.matches || !drawing) return
      stops = [drawing.start(), startDrift([...el.querySelectorAll<HTMLElement>('[data-symbol]')], STREAMS[season])]
    }
    motion.addEventListener('change', run)
    DRAWINGS[season]().then(({ default: data }) => {
      if (cancelled) return
      const layers = Object.fromEntries(
        INKS.map((ink) => [ink, el.querySelector(`[data-ink="${ink}"]`)]),
      ) as Record<Ink, HTMLPreElement>
      drawing = animateDrawing(layers, data, season)
      run()
    })
    return () => {
      cancelled = true
      motion.removeEventListener('change', run)
      stops.forEach((stop) => stop())
    }
  }, [season])

  return (
    <div className="@container bg-navy">
      <div
        ref={box}
        role="img"
        aria-label={`Santi at his desk with headphones on, typing on a laptop${LABEL[season]}, drawn in text characters`}
        className="ascii relative overflow-hidden"
        style={{ fontSize: `${100 / (SCENE.cols * 0.6)}cqw`, height: `${SCENE.rows}em` }}
      >
        {INKS.map((ink) => <pre key={ink} data-ink={ink} aria-hidden style={{ color: INK[ink] }} />)}
        {STREAMS[season].map((_, i) => (
          <span
            key={i}
            data-symbol
            aria-hidden
            className="pointer-events-none absolute top-0 left-0 whitespace-pre opacity-0 [text-shadow:0_0_4px_#172A43,0_0_4px_#172A43,0_0_4px_#172A43]"
          />
        ))}
      </div>
    </div>
  )
}
