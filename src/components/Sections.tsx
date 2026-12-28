import type { ReactNode } from 'react'
import { about, experience, profile, projects } from '../data/content'
import type { Companion, Mood } from '../lib/companion'
import { Window } from './Window'

const Heading = ({ children, className = 'text-navy' }: { children: ReactNode; className?: string }) => (
  <h2 className={`text-[clamp(44px,5.6vw,80px)] leading-[0.98] font-extrabold tracking-[-0.04em] ${className}`}>{children}</h2>
)

// On wide screens the right margin leaves room for the mate docked in the corner.
const ASIDE = 'gutter min-[1001px]:pr-[226px]!'

export function Experience() {
  return (
    <section id="experience" className={`${ASIDE} flex flex-col gap-13 pt-28 pb-24`}>
      <Heading>Experience</Heading>
      <div>
        {experience.map((job) => (
          <article key={job.title} className="job grid gap-x-14 gap-y-3 border-t-[1.5px] border-navy py-8.5 md:grid-cols-2">
            <div className="flex flex-col gap-2 text-[19px]">
              <h3 className="text-3xl leading-[1.1] font-extrabold tracking-[-0.02em] text-navy">{job.title}</h3>
              {job.place && <p>{job.place}</p>}
              {job.when && <p className="font-semibold text-navy">{job.when}</p>}
            </div>
            <p className="max-w-[32em] text-xl leading-[1.55] text-pretty">{job.detail}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export function Work() {
  return (
    <section id="work" className={`${ASIDE} flex flex-col gap-18 bg-sand py-28`}>
      <Heading>Selected work</Heading>
      {projects.filter((p) => p.image).map((p, i) => (
        <article key={p.name} className={`project flex flex-col gap-x-16 gap-y-8 min-[1001px]:items-center ${i % 2 ? 'min-[1001px]:flex-row-reverse' : 'min-[1001px]:flex-row'}`}>
          <div className="min-w-0 min-[1001px]:flex-[1.7]">
            <Window title={p.name.toLowerCase()} className="shot">
              <img src={p.image?.src} alt={p.image?.alt} loading="lazy" className="aspect-video w-full object-cover" style={{ objectPosition: p.image?.position }} />
            </Window>
          </div>
          <div className="flex min-w-0 flex-col items-start gap-4 min-[1001px]:flex-1">
            <h3 className="text-[clamp(32px,3.4vw,48px)] leading-none font-extrabold tracking-[-0.03em] text-navy">{p.name}</h3>
            <p className="max-w-[26em] text-xl leading-normal text-pretty">{p.description}</p>
            <p className="text-lg font-bold text-navy">{p.stack}</p>
            {p.link && <a href={p.link} target="_blank" rel="noopener noreferrer" className="text-link py-2.5 text-lg font-medium text-navy">View repository<span className="sr-only"> for {p.name}</span></a>}
          </div>
        </article>
      ))}
    </section>
  )
}

export function About() {
  return (
    <section id="about" className={`${ASIDE} flex flex-col gap-x-16 gap-y-8 py-28 min-[1001px]:flex-row`}>
      <div className="flex-1"><Heading>About</Heading></div>
      <p className="max-w-[27em] flex-[1.7] text-[clamp(22px,2vw,28px)] leading-[1.42] text-pretty">{about}</p>
    </section>
  )
}

const CAPTION: Record<Mood, string> = {
  quiet: 'One more before you go?',
  ask: 'One more before you go?',
  pouring: 'Hold on, water coming.',
  fresh: "Say gracias when you've had enough.",
}

export function Contact({ companion, mood }: { companion: Companion; mood: Mood }) {
  const link = 'text-link decoration-orange! py-2.5'
  return (
    <section id="contact" className="on-navy gutter relative flex flex-col gap-14 bg-navy py-20 text-paper min-[1001px]:flex-row min-[1001px]:items-center">
      <canvas ref={companion.ref('sea')} aria-hidden className="pointer-events-none absolute inset-0 hidden size-full min-[1001px]:block" />
      <div className="relative flex min-w-0 flex-1 flex-col items-start gap-7">
        <Heading className="text-paper">Let's work together</Heading>
        <p className="max-w-[25em] text-[21px] leading-normal text-sand">Open to new opportunities. If you think I'd be a good fit for your team, write to me.</p>
        <a href={`mailto:${profile.email}`} className="btn bg-orange px-6.5 py-4 text-[clamp(17px,1.5vw,21px)] wrap-anywhere text-navy">{profile.email}</a>
        <div className="flex flex-wrap gap-x-8 gap-y-1.5 text-xl font-medium">
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className={link}>LinkedIn</a>
          <a href={profile.github} target="_blank" rel="noopener noreferrer" className={link}>GitHub</a>
          <a href={profile.cv} target="_blank" rel="noopener noreferrer" className={link}>CV</a>
        </div>
      </div>
      <div className="relative flex w-full max-w-[440px] flex-col gap-4.5">
        {/* The mate comes back to this spot. */}
        <div ref={companion.ref('end')} className="aspect-[500/640] w-full" />
        <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-5 gap-y-2.5 text-lg">
          <span aria-live="polite">{CAPTION[mood]}</span>
          {(mood === 'quiet' || mood === 'ask') && (
            <button type="button" onClick={companion.pour} className="btn min-h-[46px] border-[1.5px] border-paper bg-navy px-4.5 font-semibold!">Pour another</button>
          )}
        </div>
      </div>
    </section>
  )
}
