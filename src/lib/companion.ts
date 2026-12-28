import { fit, glyphs, glyphsReady } from './glyphs'
import { MATE_BOX, MATE_FLOOR, MATE_UNIT, renderMate } from './mate'
import { drawRambla } from './rambla'
import { SCENE } from './scene'

/** quiet: nothing to say. ask: offers a refill. pouring: thermos on stage. fresh: just refilled. */
export type Mood = 'quiet' | 'ask' | 'pouring' | 'fresh'

type Part =
  | 'root' | 'win' | 'bar' | 'inner' | 'tap' | 'ask'
  | 'scene' | 'hint' | 'end' | 'status' | 'sea' | 'river' | 'trail'
  | 'mate'

interface Rect { x: number; y: number; w: number; h: number }

/** Where things are on the page. Measured when the layout changes, never while drawing. */
interface Layout { width: number; height: number; page: number; art: Rect; end: Rect; sea: Rect; ask: { w: number; h: number } }

const BAR = 44 // title bar and borders of the mate's window
const TALL = MATE_BOX.height / MATE_BOX.width
const WIDE = 1000 // below this width the mate only shows at both ends of the page
const DOCK = { width: 176, pouring: 340, margin: 22 }
const POUR_MS = 4400
const PAPER = '#F3F0E8', ORANGE = '#FF7629', WATER = '#A9D3EE'
const POURING = -0.95 // how the mate is turned while water is poured
const FRESH = [163, 194, 94], WASHED = [196, 199, 128], WET = '#8FA050'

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
  private waited = 0 // seconds since the mate was last drawn
  private pace = 16 // how long frames are taking, in milliseconds
  private turnNumber = 0
  private hush = 0

  private out: number | null = null // 0 on the desk, 1 in the corner
  private home: number | null = null // 0 in the corner, 1 in the contact section
  private framed = -1
  private rows = 0
  private drawn = ''
  private canvasWidth = 0
  private lastWidth = 0
  private placed = ''
  private layout: Layout | null = null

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
  private petting = false
  private trail: { x: number; y: number } | null = null
  private lean = { x: 0, y: 0 }
  private seaAt = 0
  private seaKey = ''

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
      this.petting = e.target instanceof Element && !!e.target.closest('.pet button')
      this.over = !this.petting && e.target instanceof Element && !!e.target.closest('a, button')
    }
    const onLeave = () => { this.mouse = null }
    motion.addEventListener('change', onMotion)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('mouseleave', onLeave)
    const measure = () => { this.measure() }
    const watch = new ResizeObserver(measure)
    for (const part of ['root', 'scene', 'end', 'ask', 'sea'] as const) {
      const el = this.el[part]
      if (el) watch.observe(el)
    }
    window.addEventListener('resize', measure)
    measure()
    glyphsReady.then(() => { this.drawn = this.seaKey = '' })
    const loop = (now: number) => {
      this.raf = requestAnimationFrame(loop)
      this.tick(now)
    }
    this.raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(this.raf)
      clearTimeout(this.hush)
      watch.disconnect()
      window.removeEventListener('resize', measure)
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
  }
  drag = (e: React.PointerEvent) => {
    if (!this.grab) return
    if (!e.buttons) { this.grab = null; return }
    const d = e.clientX - this.grab.x
    this.grab.x = e.clientX
    this.grab.far += Math.abs(d)
    // Only once it's a drag: capturing sends the click to the window instead of the button.
    if (this.grab.far > 5) e.currentTarget.setPointerCapture(e.pointerId)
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

  private measure() {
    const { root, scene, end, sea, ask } = this.el
    if (!root || !scene || !end || !sea || !ask) return
    const origin = root.getBoundingClientRect()
    const place = (el: HTMLElement): Rect => {
      const r = el.getBoundingClientRect()
      return { x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height }
    }
    this.layout = {
      width: root.offsetWidth, height: window.innerHeight, page: root.offsetHeight,
      art: place(scene), end: place(end), sea: place(sea), ask: { w: ask.offsetWidth, h: ask.offsetHeight },
    }
  }

  private tick(now: number) {
    const { win, bar, inner, tap, ask } = this.el
    if (!this.layout || !win || !bar || !inner || !tap || !ask) return
    const dt = Math.min(0.05, (now - (this.last || now)) / 1000)
    this.last = now
    if (dt > 0) this.pace += (dt * 1000 - this.pace) * 0.05
    const follow = (rate: number) => 1 - Math.exp(-rate * dt)
    const ease = (t: number) => (this.calm ? (t < 0.5 ? 0 : 1) : t * t * (3 - 2 * t))

    // On wide screens the mate's layer sticks to the top of the window, so it works in window
    // coordinates. On small ones the layer scrolls with the page, and so does the mate.
    const { width, height, page } = this.layout, small = width <= WIDE, gone = window.scrollY
    const art = { ...this.layout.art, y: this.layout.art.y - gone }
    const final = { ...this.layout.end, y: this.layout.end.y - gone }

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
    const dockWidth = (DOCK.width + (DOCK.pouring - DOCK.width) * grow) * (width >= 2000 ? 1.25 : 1)
    const dock: Rect = {
      w: dockWidth, h: 0,
      x: width - dockWidth - DOCK.margin,
      y: height - (BAR + dockWidth * TALL) - DOCK.margin,
    }

    this.read = clamp(gone / Math.max(1, page - height))
    if (this.el.hint) {
      const left = 1 - clamp(gone / 180)
      const shown = `${Math.round(left * 50) / 50}`
      if (this.el.hint.style.opacity !== shown) {
        this.el.hint.style.opacity = shown
        this.el.hint.style.visibility = left ? 'visible' : 'hidden'
      }
    }
    const outAim = clamp((gone - 60) / (desk.h * 0.8)), homeAim = clamp((height - 80 - final.y) / (final.h * 0.8))
    const f = this.calm ? 1 : follow(11)
    this.out = this.out === null ? outAim : this.out + (outAim - this.out) * f
    this.home = this.home === null ? homeAim : this.home + (homeAim - this.home) * f

    const e = ease(this.out), h = ease(this.home)
    let at: Rect, framed: number
    if (small) {
      // It changes places halfway down, long before either spot is in sight.
      const atEnd = gone + height / 2 > page / 2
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

    const top = small ? at.y + gone : at.y
    const place = `${at.x.toFixed(2)} ${top.toFixed(2)} ${at.w.toFixed(2)}`
    if (place !== this.placed) {
      this.placed = place
      const w = `${at.w}px`
      if (win.style.width !== w) {
        win.style.width = w
        win.style.height = `${BAR + (at.w - 3) * TALL}px`
      }
      win.style.transform = `translate3d(${at.x}px, ${top}px, 0)`
    }
    if (framed !== this.framed) {
      // On the desk there is no window; its frame appears once the mate is on its way.
      this.framed = framed
      win.style.backgroundColor = `rgba(23, 42, 67, ${framed})`
      win.style.borderColor = `rgba(243, 240, 232, ${framed})`
      win.style.outlineColor = `rgba(23, 42, 67, ${framed})`
      bar.style.opacity = `${framed}`
    }
    const tapping = docked && !pour ? 'block' : 'none'
    if (tap.style.display !== tapping) tap.style.display = tapping

    const show = docked && (this.mood === 'ask' || this.mood === 'fresh')
    if (show) {
      ask.style.left = `${width - DOCK.margin - this.layout.ask.w}px`
      ask.style.top = `${at.y - this.layout.ask.h - 12}px`
    }
    if (ask.classList.contains('shown') !== show) ask.classList.toggle('shown', show)

    const tall = BAR + at.w * TALL, visible = at.y < height && at.y + tall > 0
    this.drawMate(dt, follow, pour, framed, at.w, visible)
    this.movePointer(follow)
    this.drawSea(now, final, gone, height)
  }

  private drawMate(dt: number, follow: (rate: number) => number, pour: number, framed: number, width: number, visible: boolean) {
    const canvas = this.el.mate
    if (!(canvas instanceof HTMLCanvasElement)) return

    // Reading washes the yerba out, the way a mate does; water brings it back.
    const goal = clamp((this.read - this.since) / Math.max(0.12, 1 - this.since))
    if (pour > 0) this.wash = this.pourWash * (1 - clamp((pour - 0.36) / 0.34))
    else this.wash = this.wash === null ? goal : this.wash + (goal - this.wash) * follow(4)
    const wash = this.wash
    const shadeOf = Math.round(wash * 24) / 24 // few enough colors to keep their characters painted
    const yerba = `rgb(${FRESH.map((c, i) => Math.round(c + (WASHED[i] - c) * shadeOf)).join(', ')})`

    // Scrolling turns it too, where it travels with the reader.
    const aim = this.layout && this.layout.width > WIDE ? this.read * 14 : 0
    if (!this.calm) {
      this.push *= Math.exp(-4 * dt)
      if (!this.grab) {
        this.extra += this.push
        if (!pour) this.angle -= dt * 0.45
      }
      this.rolled = this.rolled === null ? aim : this.rolled + (aim - this.rolled) * follow(7)
    }
    const spin = (this.rolled ?? 0) + this.extra
    const lively = pour > 0 || !!this.grab || Math.abs(this.push) > 0.002 || Math.abs(aim - (this.rolled ?? 0)) > 0.02
    let turn = this.angle - spin
    if (pour > 0) {
      // Bring the wet side to the front, so the water never falls on the dry pile.
      this.pourTurn ??= { from: turn, to: Math.round((turn - POURING) / (Math.PI * 2)) * Math.PI * 2 + POURING }
      const t = clamp(pour / 0.2)
      turn = this.pourTurn.from + (this.pourTurn.to - this.pourTurn.from) * t * t * (3 - 2 * t)
    } else if (this.pourTurn) {
      turn = this.pourTurn.to
      this.angle = turn + spin
      this.pourTurn = null
    }

    if (!visible) return

    // Keep the characters about the same size however large the mate is.
    const solid = framed < 1, shown = width - 3
    const want = Math.max(39, Math.min(72, (shown * TALL) / (solid ? 3.5 : 4.7)))
    if (!this.rows || Math.abs(want - this.rows) > 2.2) this.rows = Math.round(want / 3) * 3
    // While it travels the canvas is stretched a little; it gets its exact size once it settles.
    const still = Math.abs(shown - this.lastWidth) < 0.05, stretch = shown / (this.canvasWidth || 1)
    this.lastWidth = shown
    if (still || stretch > 1.12 || stretch < 0.89) {
      if (this.canvasWidth !== shown && fit(canvas, shown, shown * TALL)) this.drawn = ''
      this.canvasWidth = shown
    }
    // Turning slowly by itself, half the frames look the same; fast screens don't need them all either.
    this.waited += dt
    if (this.drawn !== '' && this.waited < (lively || !still ? 0.012 : this.pace > 21 ? 0.045 : 0.03)) return
    // A device that can't keep up draws the mate every other frame, and scrolling stays light.
    if (this.pace > 21 && this.turnNumber++ % 2 && this.drawn !== '') return
    const key = `${this.rows} ${turn.toFixed(3)} ${solid} ${yerba}`
    if (!pour && key === this.drawn) return
    this.drawn = pour ? 'pouring' : key
    this.waited = 0

    const g = canvas.getContext('2d')
    if (!g) return
    const { rows, cols, chars, layers } = renderMate({ rows: this.rows, turn, pour, solid })
    const cw = canvas.width / cols, ch = canvas.height / rows
    g.clearRect(0, 0, canvas.width, canvas.height)
    if (solid) {
      // On the desk, a dark backing keeps the drawing behind from showing through.
      g.fillStyle = '#172A43'
      for (let r = 0; r < rows; r++) {
        let from = cols, to = -1
        for (let c = 0; c < cols; c++) {
          const k = r * cols + c
          if (chars[k] || (r > 0 && chars[k - cols]) || (r < rows - 1 && chars[k + cols])) {
            if (c < from) from = c
            to = c
          }
        }
        if (to >= 0) g.fillRect(Math.floor((from - 2) * cw), Math.floor(r * ch), Math.ceil((to - from + 5) * cw), Math.ceil(ch) + 1)
      }
    }
    const sheets = [PAPER, ORANGE, yerba, WATER, WET].map((color) => glyphs(ch, color))
    for (let k = 0, r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++, k++) if (chars[k]) sheets[layers[k]].draw(g, chars[k], c * cw, r * ch)
    }
  }

  private movePointer(follow: (rate: number) => number) {
    const { trail, status } = this.el
    if (!trail || !this.layout || !this.fine) return
    if (!this.mouse || this.calm) {
      if (this.trail) trail.dataset.state = 'off'
      this.el.root?.classList.remove('petting')
      this.trail = null
      return
    }
    const { x, y } = this.mouse, { width } = this.layout
    // A dot off the arrow's tail; a ring around the tip on anything clickable; a hand, instead of
    // the arrow, over the dogs.
    const at = this.over || this.petting
    const aim = { x: x + (at ? 0 : 16), y: y + (at ? 0 : 20) }
    const fresh = !this.trail, t = (this.trail ??= aim), f = this.petting ? 1 : follow(13)
    const state = this.petting ? 'pet' : this.over ? 'ring' : 'dot'
    this.el.root?.classList.toggle('petting', this.petting)
    if (trail.dataset.state !== state) trail.dataset.state = state
    if (fresh || Math.abs(aim.x - t.x) + Math.abs(aim.y - t.y) > 0.05) {
      t.x += (aim.x - t.x) * f
      t.y += (aim.y - t.y) * f
      trail.style.transform = `translate3d(${t.x.toFixed(2)}px, ${t.y.toFixed(2)}px, 0)`
    }

    if (!status || width <= WIDE || window.scrollY > this.layout.height) return
    const g = follow(5), dx = (x / width - 0.5) * -22 - this.lean.x, dy = (Math.min(y, 800) / 800 - 0.5) * -14 - this.lean.y
    if (Math.abs(dx) + Math.abs(dy) < 0.05) return
    this.lean.x += dx * g
    this.lean.y += dy * g
    status.style.transform = `translate3d(${this.lean.x.toFixed(2)}px, ${this.lean.y.toFixed(2)}px, 0)`
  }

  private drawSea(now: number, mate: Rect, gone: number, height: number) {
    const canvas = this.el.river, sea = this.layout?.sea
    if (!(canvas instanceof HTMLCanvasElement) || !sea?.w || sea.y - gone > height) return
    const key = `${sea.w} ${sea.h}`
    if (key === this.seaKey && (this.calm || now - this.seaAt < (this.pace > 21 ? 200 : 90))) return
    this.seaAt = now
    this.seaKey = key
    drawRambla(canvas, sea.w, sea.h, { x: mate.x, bottom: mate.y + mate.h - (sea.y - gone) }, this.calm ? 0 : now / 1000)
  }
}
