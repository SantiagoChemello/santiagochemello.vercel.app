import { MATE_BOX, MATE_FLOOR, MATE_UNIT, renderMate } from './mate'
import { drawRambla } from './rambla'
import { SCENE } from './scene'

/** quiet: nothing to say. ask: offers a refill. pouring: thermos on stage. fresh: just refilled. */
export type Mood = 'quiet' | 'ask' | 'pouring' | 'fresh'

type Part =
  | 'root' | 'layer' | 'win' | 'bar' | 'inner' | 'tap' | 'ask'
  | 'scene' | 'hint' | 'end' | 'status' | 'sea' | 'trailLayer' | 'trail'
  | 'back' | 'body' | 'accent' | 'yerba' | 'water'

interface Rect { x: number; y: number; w: number; h: number }

const BAR = 44 // title bar and borders of the mate's window
const TALL = MATE_BOX.height / MATE_BOX.width
const WIDE = 1000 // below this width the mate only shows at both ends of the page
const DOCK = { width: 176, pouring: 340, margin: 22 }
const POUR_MS = 4400
const FRESH = [163, 194, 94], WASHED = [214, 205, 168]

const clamp = (v: number) => Math.max(0, Math.min(1, v))
const mix = (a: Rect, b: Rect, t: number): Rect => ({
  x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, w: a.w + (b.w - a.w) * t, h: a.h,
})

/**
 * Runs everything that moves with the page: the mate that leaves Santi's desk, docks in
 * the corner, washes out as you read and grows again at the end; the thermos; the pointer's
 * trail; and the river in the contact section. It writes styles straight to the elements,
 * so React only renders when the mood changes.
 */
export class Companion {
  private el: Partial<Record<Part, HTMLElement>> = {}
  private refs = new Map<Part, (el: HTMLElement | null) => void>()
  private listeners = new Set<() => void>()
  private mood: Mood = 'quiet'

  private calm = false // the visitor prefers reduced motion
  private fine = false // there is a mouse
  private raf = 0
  private last = 0
  private frame = 0
  private hush = 0

  private out: number | null = null // 0 on the desk, 1 in the corner
  private home: number | null = null // 0 in the corner, 1 in the contact section
  private framed = -1
  private rows = 0
  private drawn = ''

  private angle = 0.5
  private rolled: number | null = null
  private extra = 0
  private push = 0
  private grab: { x: number; far: number } | null = null
  private dragged = false

  private read = 0
  private since = 0
  private wash: number | null = null
  private asked = false
  private pourStart: number | null = null
  private pourWash = 0
  private pourTurn: { from: number; to: number } | null = null

  private mouse: { x: number; y: number } | null = null
  private over = false
  private trail: { x: number; y: number; s: number } | null = null
  private lean = { x: 0, y: 0 }
  private seaAt = 0
  private seaSize = ''

  /** A stable ref callback for one of the parts. */
  ref = (part: Part) => {
    let set = this.refs.get(part)
    if (!set) {
      set = (el) => { if (el) this.el[part] = el; else delete this.el[part] }
      this.refs.set(part, set)
    }
    return set
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }
  getMood = () => this.mood
  private setMood(mood: Mood) {
    if (mood === this.mood) return
    this.mood = mood
    this.listeners.forEach((l) => l())
  }

  start = () => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMotion = () => {
      this.calm = motion.matches
      if (this.calm && this.pourStart !== null) this.finish()
    }
    this.calm = motion.matches
    this.fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      this.mouse = { x: e.clientX, y: e.clientY }
      this.over = e.target instanceof Element && !!e.target.closest('a, button')
    }
    const onLeave = () => { this.mouse = null }
    motion.addEventListener('change', onMotion)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)
    const loop = (now: number) => {
      this.raf = requestAnimationFrame(loop)
      this.tick(now)
    }
    this.raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(this.raf)
      clearTimeout(this.hush)
      motion.removeEventListener('change', onMotion)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('mouseleave', onLeave)
    }
  }

  // --- What the visitor can do -------------------------------------------------

  pour = () => {
    if (this.pourStart !== null) return
    this.pourStart = performance.now()
    this.pourWash = this.wash ?? 0
    this.over = false
    this.setMood('pouring')
    if (this.calm) this.finish()
  }
  later = () => {
    this.asked = true
    this.setMood('quiet')
  }
  /** A drag turns the mate; in the corner, a click without dragging pours. */
  hold = (e: React.PointerEvent) => {
    this.grab = { x: e.clientX, far: 0 }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  drag = (e: React.PointerEvent) => {
    if (!this.grab) return
    const d = e.clientX - this.grab.x
    this.grab.x = e.clientX
    this.grab.far += Math.abs(d)
    this.extra += d * 0.012
    this.push = d * 0.004
  }
  release = () => {
    this.dragged = !!this.grab && this.grab.far > 5
    this.grab = null
  }
  tapMate = (e: React.MouseEvent) => {
    // detail is 0 when the click comes from the keyboard.
    if (this.dragged && e.detail > 0) { this.dragged = false; return }
    this.pour()
  }

  private finish() {
    this.pourStart = null
    this.asked = true
    this.since = this.read
    this.wash = 0
    this.setMood('fresh')
    clearTimeout(this.hush)
    this.hush = window.setTimeout(() => { if (this.mood === 'fresh') this.setMood('quiet') }, 4200)
  }

  // --- One frame ---------------------------------------------------------------

  private tick(now: number) {
    const { root, layer, win, bar, inner, scene, end, tap, ask } = this.el
    if (!root || !layer || !win || !bar || !inner || !scene || !end || !tap || !ask) return
    const dt = Math.min(0.05, (now - (this.last || now)) / 1000)
    this.last = now
    const follow = (rate: number) => 1 - Math.exp(-rate * dt)
    const ease = (t: number) => (this.calm ? (t < 0.5 ? 0 : 1) : t * t * (3 - 2 * t))

    // The layer sticks to the top of the window, so everything is measured from it.
    const origin = layer.getBoundingClientRect()
    const box = (el: HTMLElement): Rect => {
      const r = el.getBoundingClientRect()
      return { x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height }
    }
    const width = layer.offsetWidth, height = window.innerHeight, small = width <= WIDE
    const page = box(root), art = box(scene), final = box(end)

    let pour = 0
    if (this.pourStart !== null) {
      pour = Math.max(0.001, (now - this.pourStart) / POUR_MS)
      if (pour >= 1) { this.finish(); pour = 0 }
    }

    // Where the mate stands on the desk, in the drawing's own coordinates.
    const u = art.w / SCENE.width
    const deskWidth = 3 + (MATE_BOX.width * SCENE.mate.unit * u) / MATE_UNIT
    const desk: Rect = {
      w: deskWidth, h: art.h,
      x: art.x + SCENE.mate.x * u - deskWidth / 2,
      y: art.y + SCENE.mate.y * u - 42.5 - (MATE_FLOOR * (deskWidth - 3)) / MATE_BOX.width,
    }
    const grow = pour > 0 ? ease(clamp(pour / 0.15)) - ease(clamp((pour - 0.86) / 0.14)) : 0
    const dockWidth = DOCK.width + (DOCK.pouring - DOCK.width) * grow
    const dock: Rect = {
      w: dockWidth, h: 0,
      x: width - dockWidth - DOCK.margin,
      y: height - (BAR + dockWidth * TALL) - DOCK.margin,
    }

    const gone = -page.y
    this.read = clamp(gone / Math.max(1, page.h - height))
    if (this.el.hint) {
      const left = 1 - clamp(gone / 180)
      this.el.hint.style.opacity = `${left}`
      this.el.hint.style.visibility = left ? 'visible' : 'hidden'
    }
    const outAim = clamp((gone - 60) / (desk.h * 0.8)), homeAim = clamp((height - 80 - final.y) / (final.h * 0.8))
    const f = this.calm ? 1 : follow(11)
    this.out = this.out === null ? outAim : this.out + (outAim - this.out) * f
    this.home = this.home === null ? homeAim : this.home + (homeAim - this.home) * f

    const e = ease(this.out), h = ease(this.home)
    let at: Rect, framed: number
    if (small) {
      const atEnd = final.y < height
      at = atEnd ? final : desk
      framed = atEnd ? 1 : 0
    } else {
      at = mix(mix(desk, dock, e), final, h)
      framed = clamp((e - 0.04) / 0.3)
      // It swells as it comes off the desk, then settles into the corner.
      const swell = this.calm ? 0 : Math.sin(Math.PI * e) * (1 - h) * 130
      at = { ...at, w: at.w + swell, x: at.x - swell * 0.75, y: at.y - swell * 0.6 }
    }
    const docked = !small && this.out > 0.97 && this.home < 0.03
    if (docked && !this.asked && this.mood === 'quiet' && this.read > 0.4) this.setMood('ask')

    const scale = (at.w - 3) / MATE_BOX.width
    win.style.width = `${at.w}px`
    win.style.height = `${BAR + (at.w - 3) * TALL}px`
    win.style.transform = `translate3d(${at.x}px, ${at.y}px, 0)`
    inner.style.transform = `scale(${scale})`
    if (framed !== this.framed) {
      // On the desk there is no window; its frame appears once the mate is on its way.
      this.framed = framed
      win.style.backgroundColor = `rgba(23, 42, 67, ${framed})`
      win.style.borderColor = `rgba(243, 240, 232, ${framed})`
      win.style.outlineColor = `rgba(23, 42, 67, ${framed})`
      bar.style.opacity = `${framed}`
    }
    tap.style.display = docked && !pour ? 'block' : 'none'

    const show = docked && (this.mood === 'ask' || this.mood === 'fresh')
    if (docked) {
      ask.style.left = `${width - DOCK.margin - ask.offsetWidth}px`
      ask.style.top = `${at.y - ask.offsetHeight - 12}px`
    }
    ask.style.visibility = show ? 'visible' : 'hidden'
    ask.style.opacity = show ? '1' : '0'
    ask.style.transform = show ? 'none' : 'translateY(14px) scale(.96)'

    this.drawMate(dt, follow, pour, framed, at.w)
    this.movePointer(follow)
    this.drawSea(now, final, height)
  }

  private drawMate(dt: number, follow: (rate: number) => number, pour: number, framed: number, width: number) {
    const { inner, back, body, accent, yerba, water } = this.el
    if (!inner || !back || !body || !accent || !yerba || !water) return

    // Reading washes the yerba out, the way a mate does; water brings it back.
    const goal = clamp((this.read - this.since) / Math.max(0.12, 1 - this.since))
    if (pour > 0) this.wash = this.pourWash * (1 - clamp((pour - 0.36) / 0.34))
    else this.wash = this.wash === null ? goal : this.wash + (goal - this.wash) * follow(4)
    const wash = this.wash
    const color = `rgb(${FRESH.map((c, i) => Math.round(c + (WASHED[i] - c) * wash)).join(', ')})`

    let turn = 0
    if (!this.calm) {
      this.push *= Math.exp(-4 * dt)
      if (!this.grab) {
        this.extra += this.push
        if (!pour) this.angle -= dt * 0.45
      }
      const aim = this.read * 14
      this.rolled = this.rolled === null ? aim : this.rolled + (aim - this.rolled) * follow(7)
    }
    const spin = (this.rolled ?? 0) + this.extra
    turn = this.angle - spin
    if (pour > 0) {
      // Bring the straw round to the right, clear of the water, and carry on from there.
      this.pourTurn ??= { from: turn, to: Math.round(turn / (Math.PI * 2)) * Math.PI * 2 }
      const t = clamp(pour / 0.2)
      turn = this.pourTurn.from + (this.pourTurn.to - this.pourTurn.from) * t * t * (3 - 2 * t)
    } else if (this.pourTurn) {
      turn = this.pourTurn.to
      this.angle = turn + spin
      this.pourTurn = null
    }

    // Keep the characters about the same size however large the mate is.
    const solid = framed < 1
    const want = Math.max(39, Math.min(72, ((width - 3) * TALL) / (solid ? 3.5 : 4.7)))
    if (!this.rows || Math.abs(want - this.rows) > 2.2) this.rows = Math.round(want / 3) * 3
    yerba.style.color = color
    if (this.rows > 59 && this.frame++ % 2) return
    const key = `${this.rows} ${turn.toFixed(4)} ${solid}`
    if (!pour && key === this.drawn) return
    this.drawn = pour ? '' : key

    const text = renderMate({ rows: this.rows, turn, pour, solid })
    inner.style.fontSize = `${text.fontSize}px`
    if (back.textContent !== text.back) back.textContent = text.back
    body.textContent = text.body
    accent.textContent = text.accent
    yerba.textContent = text.yerba
    water.textContent = text.water
  }

  private movePointer(follow: (rate: number) => number) {
    const { trail, trailLayer, status } = this.el
    if (!trail || !trailLayer) return
    if (!this.mouse || this.calm || !this.fine) {
      trail.style.opacity = '0'
      this.trail = null
      return
    }
    const r = trailLayer.getBoundingClientRect()
    const x = this.mouse.x - r.left, y = this.mouse.y - r.top
    // A dot off the arrow's tail; a ring around the tip on anything clickable.
    const aim = { x: x + (this.over ? 0 : 16), y: y + (this.over ? 0 : 20), s: this.over ? 42 : 10 }
    const t = (this.trail ??= { ...aim, s: 4 }), f = follow(13)
    t.x += (aim.x - t.x) * f
    t.y += (aim.y - t.y) * f
    t.s += (aim.s - t.s) * f
    trail.style.transform = `translate3d(${t.x - t.s / 2}px, ${t.y - t.s / 2}px, 0)`
    trail.style.width = trail.style.height = `${t.s}px`
    trail.style.backgroundColor = `rgba(255, 118, 41, ${Math.max(0, 1 - (t.s - 10) / 14)})`
    trail.style.opacity = '0.95'

    if (!status) return
    if (trailLayer.offsetWidth <= WIDE) { status.style.transform = ''; return }
    const g = follow(5)
    this.lean.x += ((x / trailLayer.offsetWidth - 0.5) * -22 - this.lean.x) * g
    this.lean.y += ((Math.min(y, 800) / 800 - 0.5) * -14 - this.lean.y) * g
    status.style.transform = `translate3d(${this.lean.x}px, ${this.lean.y}px, 0)`
  }

  private drawSea(now: number, mate: Rect, height: number) {
    const sea = this.el.sea
    if (!(sea instanceof HTMLCanvasElement) || !sea.offsetWidth || mate.y > height + 200) return
    const size = `${sea.offsetWidth} ${sea.offsetHeight} ${document.fonts.status}`
    if (size === this.seaSize && (this.calm || now - this.seaAt < 66)) return
    this.seaAt = now
    this.seaSize = size
    const top = sea.getBoundingClientRect().top - (this.el.layer?.getBoundingClientRect().top ?? 0)
    drawRambla(sea, { x: mate.x, bottom: mate.y + mate.h - top }, this.calm ? 0 : now / 1000)
  }
}
