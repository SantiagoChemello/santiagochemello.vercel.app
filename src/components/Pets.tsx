import { useEffect, useRef, useState } from 'react'
import drawings from '../data/pets.json'
import { useCopy } from '../lib/lang'

const PETS = [['polo', 'Polo'], ['leo', 'Leo'], ['lana', 'Lana']] as const
type Id = (typeof PETS)[number][0]

/** Pixels of one part of a drawing, a path for each color. */
const Pixels = ({ of }: { of: string[][] }) => of.map(([color, d], i) => <path key={i} fill={color} d={d} />)

/** Blinks now and then; its eyes close in two happy arcs while it's being petted. */
function Dog({ id, happy }: { id: Id; happy: boolean }) {
  const { base, eyes, blink, happy: smiling, face } = drawings[id]
  return (
    <>
      <Pixels of={base} />
      {happy ? <Pixels of={smiling} /> : <><g className="eyes"><Pixels of={eyes} /></g><g className="lids"><Pixels of={blink} /></g></>}
      <Pixels of={face} />
    </>
  )
}

const HEART = 'M1 0h2v1h1v-1h2v1h1v2h-1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h-1v-2h1z'
const SPOTS = [62, 34, 78, 48, 24]

function Pet({ id, name }: { id: Id; name: string }) {
  const { t } = useCopy()
  const [hearts, setHearts] = useState<number[]>([])
  const count = useRef(0), timers = useRef(new Set<number>())
  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach((timer) => clearTimeout(timer))
  }, [])

  const cuddle = () => {
    const heart = count.current++
    setHearts((all) => [...all.slice(-7), heart])
    const timer = window.setTimeout(() => {
      timers.current.delete(timer)
      setHearts((all) => all.filter((h) => h !== heart))
    }, 1300)
    timers.current.add(timer)
  }

  return (
    <li className="pet relative">
      <button type="button" onClick={cuddle} className="flex w-full flex-col items-center gap-1.5 rounded-md">
        {/* One layer rises under the mouse and the other sways. */}
        <span className="lift block w-full">
          <span className="sway block">
            <svg viewBox="0 0 34 26" shapeRendering="crispEdges" role="img" aria-label={t.about.pets[id]} className="block w-full overflow-visible">
              <Dog id={id} happy={hearts.length > 0} />
            </svg>
          </span>
        </span>
        <span className="sr-only">{t.about.pets.invite}</span>
        <span className="name text-lg font-semibold text-navy">{name}</span>
      </button>
      {hearts.map((h) => (
        <svg key={h} aria-hidden viewBox="0 0 7 6" shapeRendering="crispEdges" className="heart" style={{ left: `${SPOTS[h % 5]}%`, width: h % 2 ? 14 : 21 }}>
          <path d={HEART} fill={h % 2 ? '#EDBFA6' : '#E39A74'} />
          <path d="M1 1h1v1h-1z" fill="#F6DCCD" />
        </svg>
      ))}
    </li>
  )
}

/** Santi's three dogs, in pixels. They float under the mouse and like to be petted. */
export function Pets() {
  return (
    <ul className="grid w-full grid-cols-3 gap-6">
      {PETS.map(([id, name]) => <Pet key={id} id={id} name={name} />)}
    </ul>
  )
}

const HAND = [
  '.......oo.......', '...oo.offooo....', '..offooffoffo...', '..offooffoffo.o.',
  '...offoffoffoofo', '...offoffoffoffo', '.oo.offffffffffo', 'offooffffffffffo',
  'offfffffffffffo.', '.offffffffffffo.', '..offfffffffffo.', '..offffffffffo..',
  '...offffffffo...', '....offffffo....', '....offffffo....', '....oooooooo....',
]
const cells = (kind: string) => HAND.flatMap((row, y) => [...row].map((c, x) => (c === kind ? `M${x} ${y}h1v1h-1z` : ''))).join('')

/** What the mouse turns into over a dog. The pointer's trail carries it. */
export function PettingHand() {
  const { t } = useCopy()
  return (
    <div className="hand">
      <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className="block w-9">
        <path d={cells('f')} fill="#FFFDF8" />
        <path d={cells('o')} fill="#3B2A24" />
      </svg>
      <span>{t.about.pets.pet}</span>
    </div>
  )
}
