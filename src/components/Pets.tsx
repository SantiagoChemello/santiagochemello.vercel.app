import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useCopy } from '../lib/lang'

const HEAD = 'M220 48C302 44 356 92 358 160C359 206 340 234 320 256C306 318 270 342 220 342C170 342 134 318 120 256C100 234 81 206 82 160C84 92 138 44 220 48Z'
const LEFT_EAR = 'M116 80C68 56 26 92 17 148C9 204 22 254 53 262C86 270 100 226 102 188C104 158 114 124 136 100Z'
const RIGHT_EAR = 'M324 80C372 56 414 92 423 148C431 204 418 254 387 262C354 270 340 226 338 188C336 158 326 124 304 100Z'
const DARK = '#1E1A1B', LINE = '#172A43'

/** Closed in two happy arcs while the dog is being petted. */
function Eyes({ iris, happy, closed = DARK }: { iris: string; happy: boolean; closed?: string }) {
  if (happy) return <path d="M132 190Q156 158 180 190M260 190Q284 158 308 190" fill="none" stroke={closed} strokeWidth="12" strokeLinecap="round" />
  return (
    <g className="blink">
      {[156, 284].map((x) => (
        <g key={x}>
          <circle cx={x} cy="180" r="29" fill={DARK} />
          <circle cx={x} cy="181" r="21" fill={iris} />
          <circle cx={x} cy="181" r="14" fill={DARK} />
          <circle cx={x + 9} cy="170" r="9" fill="#FFF" />
          <circle cx={x - 9} cy="191" r="4" fill="#FFF" />
        </g>
      ))}
    </g>
  )
}

const Nose = ({ shine = '#77727A' }: { shine?: string }) => (
  <>
    <path d="M180 232C190 218 250 218 260 232C264 254 242 268 220 270C198 268 176 254 180 232Z" fill={DARK} />
    <path d="M198 233C206 228 222 227 230 229" fill="none" stroke={shine} strokeWidth="7" strokeLinecap="round" />
  </>
)

const Smile = ({ wide = 0 }: { wide?: number }) => (
  <path d={`M220 268V284M220 284C206 ${304 + wide} ${178 - wide} ${302 + wide} ${168 - wide} 284M220 284C234 ${304 + wide} ${262 + wide} ${302 + wide} ${272 + wide} 284`} fill="none" stroke={DARK} strokeWidth="9" strokeLinecap="round" />
)

/** Ears behind, then the face, with its markings kept inside the outline. */
function Head({ id, fur, ears, spots, markings, children }: { id: string; fur: string; ears: [string, string]; spots?: ReactNode; markings: ReactNode; children: ReactNode }) {
  const line = { fill: 'none', stroke: LINE, strokeWidth: 7, strokeLinejoin: 'round' } as const
  return (
    <>
      <clipPath id={`${id}-ear`}><path d={LEFT_EAR} /></clipPath>
      <clipPath id={`${id}-face`}><path d={HEAD} /></clipPath>
      <path d={LEFT_EAR} fill={ears[0]} />
      <g clipPath={`url(#${id}-ear)`}>{spots}</g>
      <path d={LEFT_EAR} {...line} />
      <path d={RIGHT_EAR} {...line} fill={ears[1]} />
      <path d={HEAD} fill={fur} />
      <g clipPath={`url(#${id}-face)`}>{markings}</g>
      <path d={HEAD} {...line} />
      {children}
    </>
  )
}

const Polo = ({ happy }: { happy: boolean }) => (
  <Head
    id="polo" fur="#FFFDF8" ears={['#FFFDF8', '#96502F']}
    spots={<g fill="#B9683F"><ellipse cx="44" cy="140" rx="18" ry="22" /><ellipse cx="80" cy="172" rx="13" ry="17" /><ellipse cx="42" cy="208" rx="21" ry="20" /><ellipse cx="104" cy="94" rx="24" ry="17" /><circle cx="74" cy="238" r="9" /><circle cx="76" cy="122" r="7" /></g>}
    markings={<>
      <path d="M60 30H188C206 90 210 160 196 204C182 240 150 256 90 254Z" fill="#C8743A" />
      <path d="M256 30H380V222C350 230 326 220 308 206C268 180 248 104 256 30Z" fill="#C8743A" />
      <ellipse cx="220" cy="316" rx="76" ry="44" fill="#F6DDD3" />
    </>}
  >
    <Eyes iris="#B8702F" happy={happy} />
    <Nose />
    <Smile />
  </Head>
)

const Leo = ({ happy }: { happy: boolean }) => (
  <Head
    id="leo" fur="#C9854D" ears={['#54352B', '#54352B']}
    markings={<>
      <path d="M206 40H234L226 122H214Z" fill="#A5683E" />
      <ellipse cx="156" cy="182" rx="42" ry="39" fill="#955C39" /><ellipse cx="284" cy="182" rx="42" ry="39" fill="#955C39" />
      <path d="M220 206C268 204 304 226 318 262V360H122V262C136 226 172 204 220 206Z" fill="#6E5348" />
    </>}
  >
    <path d="M134 130Q152 114 174 122M306 130Q288 114 266 122" fill="none" stroke="#7E4C2F" strokeWidth="11" strokeLinecap="round" />
    <Eyes iris="#D08732" happy={happy} />
    <path d="M194 292C200 326 240 326 246 292Z" fill="#F08A94" />
    <Nose />
    <Smile wide={6} />
  </Head>
)

const Lana = ({ happy }: { happy: boolean }) => (
  <Head
    id="lana" fur="#3A3230" ears={['#2A2422', '#2A2422']}
    markings={<>
      <path d="M96 120L136 90M92 152L122 130M344 120L304 90M348 152L318 130M196 52L200 84M244 52L240 84M104 222L132 234M336 222L308 234" stroke="#483C36" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="220" cy="326" rx="70" ry="34" fill="#7D746F" />
      <path d="M130 250H310V286C284 306 244 300 220 288C196 300 156 306 130 286Z" fill="#3A3230" />
    </>}
  >
    <Eyes iris="#D58A35" happy={happy} closed="#F3F0E8" />
    <path d="M194 292H246V330C246 366 194 366 194 330Z" fill="#F08A94" />
    <path d="M220 296V330" stroke="#D66C79" strokeWidth="6" strokeLinecap="round" />
    <Nose shine="#9A9396" />
    <Smile wide={6} />
  </Head>
)

const PETS = [
  { id: 'polo', name: 'Polo', Drawing: Polo, tilt: -5 },
  { id: 'leo', name: 'Leo', Drawing: Leo, tilt: 0 },
  { id: 'lana', name: 'Lana', Drawing: Lana, tilt: 5 },
] as const

function Pet({ id, name, Drawing, tilt }: (typeof PETS)[number]) {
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
        <svg viewBox="0 30 440 340" role="img" aria-label={t.about.pets[id]} className="block w-full overflow-visible">
          <g transform={`rotate(${tilt} 220 200)`}><g className="head"><Drawing happy={hearts.length > 0} /></g></g>
        </svg>
        <span className="grid justify-items-center text-base font-semibold whitespace-nowrap text-navy">
          <span aria-hidden className="name">{name}</span>
          <span className="invite">{t.about.pets.pet} {name}</span>
        </span>
      </button>
      {hearts.map((h) => (
        <svg key={h} aria-hidden viewBox="0 0 24 22" className="heart" style={{ left: `${[50, 26, 72, 40, 62][h % 5]}%`, rotate: `${[0, -16, 14, -8, 10][h % 5]}deg` }}>
          <path d="M12 21C5 15 1 11 1 6.500 1 3 3.700 1 6.500 1 9 1 11 2.500 12 4.500 13 2.500 15 1 17.500 1 20.300 1 23 3 23 6.500 23 11 19 15 12 21Z" fill="#E24B3E" />
        </svg>
      ))}
    </li>
  )
}

/** Santi's three dogs. They blink on their own, tilt their heads under the mouse and like to be petted. */
export function Pets() {
  const { t } = useCopy()
  return (
    <div className="flex flex-col gap-5">
      <h3 className="text-2xl font-bold tracking-[-0.02em] text-navy">{t.about.pets.title}</h3>
      <ul className="grid max-w-88 grid-cols-3 gap-6">
        {PETS.map((pet) => <Pet key={pet.id} {...pet} />)}
      </ul>
    </div>
  )
}
