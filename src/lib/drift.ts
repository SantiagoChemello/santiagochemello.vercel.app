import type { Season } from './season'

/** One stream of small symbols. Positions and distances are fractions of the drawing. */
export interface Stream {
  bag: string[]
  ink: string[]
  size: number
  x: [number, number]
  y: [number, number]
  go: [number, number]
  sway: number
  last: number
  rest: [number, number]
  first: number
  flap?: boolean
}

const CODE = ['{ }', '</>', ';', '=>', '( )', 'λ', '&&', '#', '[ ]', '01', '*', '~', '!=', '++']
const MUSIC = ['♪', '♫', '♩', '♬']

const byLaptop = (i: number, bag = CODE): Stream => ({
  bag, ink: ['#FF7629', '#D8D0C2', '#A3C25E'], size: 2.4,
  x: [0.04 + i * 0.07, 0.09 + i * 0.07], y: [0.5, 0.57], go: [0, -0.2],
  sway: 1.3, last: 5600, rest: [500, 2600], first: 300 + i * 1300,
})
const byEar: Stream = {
  bag: MUSIC, ink: ['#FF7629', '#D8D0C2'], size: 2.6,
  x: [0.84, 0.9], y: [0.19, 0.27], go: [0.04, -0.13],
  sway: 1, last: 4200, rest: [1800, 4600], first: 1500,
}
const byFace: Stream = { ...byEar, x: [0.44, 0.47], y: [0.2, 0.3], go: [-0.05, -0.12], rest: [6500, 13000], first: 6000 }

const bat = (i: number): Stream => ({
  bag: ['^v^', '^o^', '/^v^\\'], ink: ['#B9A8EC', '#D8D0C2'], size: 3 - i * 0.4,
  x: i % 2 ? [0.38, 0.44] : [0.01, 0.05], y: [0.06 + i * 0.11, 0.14 + i * 0.11], go: [i % 2 ? -0.38 : 0.38, -0.05],
  sway: 0, last: 7600, rest: [900, 4200], first: 200 + i * 2300, flap: true,
})
const FLAKES: [number, number][] = [[0.01, 0.08], [0.38, 0.46], [0.86, 0.97], [0.18, 0.34], [0.92, 0.98], [0.08, 0.16]]
const flake = (i: number): Stream => ({
  bag: ['*', '·', '+', '❄', '*'], ink: ['#F3F0E8'], size: 1.8 + (i % 3) * 0.5,
  x: FLAKES[i], y: [0, 0.04], go: [0.03, 0.5],
  sway: 2, last: 9000 + i * 700, rest: [100, 1600], first: i * 1100,
})

export const STREAMS: Record<Season, Stream[]> = {
  normal: [...[0, 1, 2, 3, 4].map((i) => byLaptop(i)), byEar, byFace],
  halloween: [bat(0), bat(1), bat(2), byLaptop(2, ['boo', '{ }', '?', '</>', '!']), byLaptop(4, ['boo', ';', '=>', '!']), byEar, byFace],
  christmas: [...FLAKES.map((_, i) => flake(i)), byEar, byFace],
}

const any = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)]
const within = ([a, b]: [number, number]) => a + Math.random() * (b - a)

/** Sends symbols across the drawing, one after another in each element. Returns a stop function. */
export function startDrift(elements: HTMLElement[], streams: Stream[]) {
  let live = true
  const runs: (Animation | undefined)[] = []

  const send = (i: number, wait: number) => {
    const el = elements[i], p = streams[i], box = el?.parentElement
    if (!live || !el || !p || !box) return
    let pick = any(p.bag)
    for (let n = 0; n < 6 && p.bag.length > 5 && elements.some((e) => e.textContent === pick); n++) pick = any(p.bag)
    el.textContent = pick
    Object.assign(el.style, { color: any(p.ink), fontSize: `${p.size}em`, left: `${within(p.x) * 100}%`, top: `${within(p.y) * 100}%` })
    const side = (Math.random() < 0.5 ? -1 : 1) * p.sway, count = p.flap ? 24 : 8
    const frames = Array.from({ length: count + 1 }, (_, k) => {
      const t = k / count, lean = Math.sin(t * Math.PI * 2) * side, bob = p.flap ? Math.sin(t * 9) * 0.5 : 0
      const pose = p.flap ? `scaleY(${k % 2 ? 0.7 : 1})` : `rotate(${lean * 5}deg)`
      return {
        opacity: 0.88 * Math.min(1, t / 0.16, (1 - t) / 0.28),
        transform: `translate(calc(${p.go[0] * box.clientWidth * t}px + ${lean}em), calc(${p.go[1] * box.clientHeight * t}px + ${bob}em)) ${pose}`,
      }
    })
    const run = el.animate(frames, { duration: p.last * (0.85 + Math.random() * 0.35), delay: wait, fill: 'backwards' })
    run.onfinish = () => send(i, within(p.rest))
    runs[i] = run
  }

  streams.forEach((p, i) => send(i, p.first))
  return () => {
    live = false
    runs.forEach((run) => run?.cancel())
  }
}
