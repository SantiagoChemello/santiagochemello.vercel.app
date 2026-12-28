import { profile } from '../data/content'
import type { Companion } from '../lib/companion'
import { SantiScene } from './SantiScene'
import { Window } from './Window'

export function Hero({ companion }: { companion: Companion }) {
  return (
    <section className="relative grid min-[1001px]:min-h-[764px] min-[1001px]:grid-cols-2">
      <div className="flex min-w-0 flex-col items-start gap-7 py-16 pr-6 pl-[clamp(20px,5vw,72px)] min-[1001px]:pt-26">
        <h1 className="-ml-[0.03em] text-[clamp(64px,9.4vw,135px)] leading-[0.92] font-extrabold tracking-[-0.045em] text-navy">
          Hey,<br />I'm Santi.
        </h1>
        <p className="text-[clamp(20px,1.8vw,26px)] font-bold text-navy">{profile.role}</p>
        <p className="max-w-[25em] text-xl leading-normal text-pretty">{profile.intro}</p>
        <div className="flex flex-wrap items-center gap-x-6.5 gap-y-3.5 pt-1 text-lg text-navy">
          <a href="#work" className="btn bg-orange px-6.5 py-[15px]">See my work</a>
          <a href={profile.cv} target="_blank" rel="noopener noreferrer" className="text-link py-3 font-medium">Read my CV</a>
        </div>
      </div>
      <div className="flex min-w-0 items-center justify-center bg-navy px-5 py-13.5">
        <div className="w-full max-w-[640px] overflow-hidden rounded-md border-[1.5px] border-paper">
          <Window title="santi.txt" className="rounded-none! border-0!">
            <div ref={companion.ref('scene')}><SantiScene /></div>
          </Window>
        </div>
      </div>
      <div ref={companion.ref('status')} className="z-12 m-5 min-[1001px]:absolute min-[1001px]:top-[648px] min-[1001px]:left-[37%] min-[1001px]:m-0 min-[1001px]:w-80">
        <Window title="status">
          <p className="flex items-center gap-3 p-4.5 text-lg leading-snug"><span aria-hidden className="dot" />Open to new opportunities</p>
        </Window>
      </div>
    </section>
  )
}
