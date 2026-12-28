import { Github, Linkedin } from 'lucide-react'
import { profile } from '../data/content'
import type { Companion } from '../lib/companion'
import { SantiScene } from './SantiScene'
import { Window } from './Window'

const SOCIAL = [
  { name: 'GitHub', href: profile.github, Icon: Github },
  { name: 'LinkedIn', href: profile.linkedin, Icon: Linkedin },
]

/** Fills the first screen, so the next section only shows after scrolling. */
export function Hero({ companion }: { companion: Companion }) {
  return (
    <section className="relative grid min-[1001px]:min-h-[max(100svh,620px)] min-[1001px]:grid-cols-2">
      <div className="flex min-w-0 flex-col items-start justify-center gap-7 py-16 pr-6 pl-[clamp(20px,5vw,72px)] min-[1001px]:pb-28">
        <h1 className="-ml-[0.03em] text-[clamp(64px,9.4vw,135px)] leading-[0.92] font-extrabold tracking-[-0.045em] text-navy">
          Hey,<br />I'm Santi.
        </h1>
        <p className="text-[clamp(20px,1.8vw,26px)] font-bold text-navy">{profile.role}</p>
        <p className="max-w-[25em] text-xl leading-normal text-pretty">{profile.intro}</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4 pt-1 text-lg text-navy">
          <a href="#work" className="btn bg-orange px-6.5 py-[15px]">See my work</a>
          <a href={profile.cv} target="_blank" rel="noopener noreferrer" className="text-link py-3 font-medium">Read my CV</a>
          <div className="flex gap-3">
            {SOCIAL.map(({ name, href, Icon }) => (
              <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name} title={name} className="btn border-[1.5px] border-navy bg-paper p-[13px]">
                <Icon aria-hidden size={22} strokeWidth={1.75} />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="flex min-w-0 items-center justify-center bg-navy px-5 py-13.5">
        <div className="relative w-full max-w-[640px] min-[1001px]:max-w-[min(640px,calc((100svh-160px)*1.07))] min-[1600px]:max-w-[min(800px,calc((100svh-200px)*1.07))]">
          <div className="overflow-hidden rounded-md border-[1.5px] border-paper">
            <Window title="santi.txt" className="rounded-none! border-0!">
              <div ref={companion.ref('scene')}><SantiScene /></div>
            </Window>
          </div>
          <div ref={companion.ref('status')} className="absolute -bottom-15 -left-30 z-12 hidden w-75 min-[1001px]:block min-[1280px]:-left-55">
            <Status />
          </div>
        </div>
      </div>
      <div className="m-5 min-[1001px]:hidden"><Status /></div>
      <a
        ref={companion.ref('hint')}
        href="#experience"
        className="absolute bottom-7 left-[clamp(20px,5vw,72px)] hidden items-center gap-4 py-2 text-[17px] font-medium text-navy min-[1001px]:flex"
      >
        <span aria-hidden className="falling font-mono text-lg"><span>v</span><span>v</span><span>v</span></span>
        Scroll down, the mate comes with you
      </a>
    </section>
  )
}

function Status() {
  return (
    <Window title="status">
      <p className="flex items-center gap-3 p-4.5 text-lg leading-snug"><span aria-hidden className="dot" />Open to new opportunities</p>
    </Window>
  )
}
