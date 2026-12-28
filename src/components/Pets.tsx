import type { ReactNode } from 'react'
import { useCopy } from '../lib/lang'
import { Window } from './Window'

const HEAD = 'M220 62C282 58 332 88 342 140C350 186 332 222 314 252C306 270 306 292 302 316C296 366 262 398 220 398C178 398 144 366 138 316C134 292 134 270 126 252C108 222 90 186 98 140C108 88 158 58 220 62Z'
const LEFT_EAR = 'M124 88C80 72 40 102 28 150C16 200 22 256 50 270C80 282 102 236 110 196C114 168 122 130 138 104Z'
const RIGHT_EAR = 'M316 88C360 72 400 102 412 150C424 200 418 256 390 270C360 282 338 236 330 196C326 168 318 130 302 104Z'
const DARK = '#1E1A1B'

function Eyes({ iris, y = 188 }: { iris: string; y?: number }) {
  return (
    <g className="blink">
      {[160, 280].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={y} rx="25" ry="23" fill={DARK} />
          <circle cx={x} cy={y} r="15" fill={iris} />
          <circle cx={x} cy={y} r="8" fill={DARK} />
          <circle cx={x + 7} cy={y - 8} r="5.5" fill="#FFF" />
        </g>
      ))}
    </g>
  )
}

const Nose = ({ shine = '#6E6A70' }: { shine?: string }) => (
  <>
    <path d="M170 270C184 254 256 254 270 270C276 296 248 318 220 320C192 318 164 296 170 270Z" fill={DARK} />
    <path d="M190 275C200 269 222 268 232 271" fill="none" stroke={shine} strokeWidth="8" strokeLinecap="round" />
  </>
)

/** A head: ears behind, then the face, with its markings kept inside the outline. */
function Head({ id, fur, ears, spots, markings, children }: { id: string; fur: string; ears: [string, string]; spots?: ReactNode; markings: ReactNode; children: ReactNode }) {
  return (
    <>
      <clipPath id={`${id}-ear`}><path d={LEFT_EAR} /></clipPath>
      <clipPath id={`${id}-face`}><path d={HEAD} /></clipPath>
      <path d={LEFT_EAR} fill={ears[0]} />
      <g clipPath={`url(#${id}-ear)`}>{spots}</g>
      <path d={RIGHT_EAR} fill={ears[1]} />
      <path d={HEAD} fill={fur} stroke="#D8D0C2" strokeWidth="13" />
      <path d={HEAD} fill={fur} />
      <g clipPath={`url(#${id}-face)`}>{markings}</g>
      {children}
    </>
  )
}

const Polo = () => (
  <Head
    id="polo" fur="#FFFDF8" ears={['#FFFDF8', '#96502F']}
    spots={<g fill="#B9683F"><ellipse cx="50" cy="148" rx="18" ry="22" /><ellipse cx="86" cy="178" rx="13" ry="17" /><ellipse cx="48" cy="216" rx="22" ry="21" /><ellipse cx="112" cy="104" rx="24" ry="17" /><circle cx="78" cy="246" r="9" /><circle cx="84" cy="128" r="7" /></g>}
    markings={<>
      <path d="M80 40H190C206 100 208 170 192 216C178 252 150 270 100 264Z" fill="#C8743A" />
      <path d="M258 40H360V232C336 238 316 226 300 206C266 182 250 110 258 40Z" fill="#C8743A" />
      <ellipse cx="220" cy="364" rx="84" ry="50" fill="#F6DDD3" />
    </>}
  >
    <Eyes iris="#B8702F" />
    <Nose />
    <path d="M220 318V342M220 342C206 362 182 362 168 350M220 342C234 362 258 362 272 350" fill="none" stroke={DARK} strokeWidth="9" strokeLinecap="round" />
  </Head>
)

const Leo = () => (
  <Head
    id="leo" fur="#C47F48" ears={['#54352B', '#54352B']}
    markings={<>
      <path d="M204 50H236L228 146H212Z" fill="#8E5633" />
      <ellipse cx="160" cy="190" rx="38" ry="34" fill="#7A4A30" /><ellipse cx="280" cy="190" rx="38" ry="34" fill="#7A4A30" />
      <path d="M220 238C262 236 302 262 318 306V410H122V306C138 262 178 236 220 238Z" fill="#5A4540" />
    </>}
  >
    <path d="M130 152L184 140M310 152L256 140" stroke="#6B3F28" strokeWidth="13" strokeLinecap="round" />
    <Eyes iris="#C77A2C" y={192} />
    <Nose />
    <path d="M220 318V342M220 342C206 354 184 356 168 353M220 342C234 354 256 356 272 353" fill="none" stroke={DARK} strokeWidth="9" strokeLinecap="round" />
    <path d="M128 396C168 436 272 436 312 396L320 426C276 464 164 464 120 426Z" fill="#C8443C" />
    <circle cx="220" cy="452" r="13" fill="none" stroke="#8B8F96" strokeWidth="7" />
  </Head>
)

const Lana = () => (
  <Head
    id="lana" fur="#3A3230" ears={['#27211F', '#27211F']}
    markings={<>
      <path d="M108 122L156 86M100 160L138 130M332 122L284 86M340 160L302 130M194 62L200 112M246 62L240 112M110 226L148 244M330 226L292 244M128 262L154 272M312 262L286 272" stroke="#8A6242" strokeWidth="9" strokeLinecap="round" />
      <ellipse cx="220" cy="372" rx="74" ry="46" fill="#8C827C" />
      <path d="M146 300H294V338C270 356 240 352 220 340C200 352 170 356 146 338Z" fill="#3A3230" />
    </>}
  >
    <Eyes iris="#D58A35" />
    <Nose shine="#8C8689" />
    <path d="M128 396C168 436 272 436 312 396L320 426C276 464 164 464 120 426Z" fill="#FF7629" />
    <path d="M192 348H248V396C248 432 192 432 192 396Z" fill="#F08A94" />
    <path d="M220 352V392" stroke="#D66C79" strokeWidth="6" strokeLinecap="round" />
    <path d="M220 318V340M154 330C172 354 202 356 220 340C238 356 268 354 286 330" fill="none" stroke={DARK} strokeWidth="9" strokeLinecap="round" />
  </Head>
)

const PETS = [
  { name: 'polo', Drawing: Polo, tilt: -5, down: 30 },
  { name: 'leo', Drawing: Leo, tilt: 0, down: 0 },
  { name: 'lana', Drawing: Lana, tilt: 6, down: 0 },
] as const

/** Santi's three dogs. They blink on their own, and tilt their heads under the mouse. */
export function Pets() {
  const { t } = useCopy()
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-2xl font-bold tracking-[-0.02em] text-navy">{t.about.pets.title}</h3>
      <ul className="grid max-w-[480px] grid-cols-3 gap-3">
        {PETS.map(({ name, Drawing, tilt, down }) => (
          <li key={name} className="pet">
            <Window title={name}>
              <svg viewBox="4 38 432 446" role="img" aria-label={t.about.pets[name]} className="block w-full bg-sand p-[5%]">
                <g transform={`translate(0 ${down}) rotate(${tilt} 220 250)`}><g className="head"><Drawing /></g></g>
              </svg>
            </Window>
          </li>
        ))}
      </ul>
    </div>
  )
}
