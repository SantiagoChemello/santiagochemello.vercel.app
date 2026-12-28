import type { ReactNode } from 'react'
import { links, projects } from '../data/content'
import type { Companion, Mood } from '../lib/companion'
import { MATE_WINDOW_RATIO } from '../lib/mate'
import { useCopy } from '../lib/lang'
import { CopyEmail } from './CopyEmail'
import { CvMenu } from './CvMenu'
import { Pets } from './Pets'
import { Window } from './Window'

const SIZE = 'text-[clamp(44px,5.6vw,80px)] min-[2000px]:text-[100px]'
const Heading = ({ children, className = 'text-navy', size = SIZE }: { children: ReactNode; className?: string; size?: string }) => (
  <h2 className={`${size} leading-[0.98] font-extrabold tracking-[-0.04em] ${className}`}>{children}</h2>
)

// On wide screens the right margin leaves room for the mate docked in the corner.
const ASIDE = 'gutter min-[1001px]:pr-[max(248px,var(--gutter))]! min-[2000px]:pr-[max(280px,var(--gutter))]!'

export function Experience() {
  const { t } = useCopy()
  return (
    <section id="experience" className={`${ASIDE} flex flex-col gap-10 pt-18 pb-14 min-[1001px]:gap-13 min-[1001px]:pt-28 min-[1001px]:pb-24`}>
      <Heading>{t.experience.title}</Heading>
      <div>
        {t.experience.jobs.map((job) => (
          <article key={job.title} className="job grid gap-x-14 gap-y-3 border-t-[1.5px] border-navy py-8.5 md:grid-cols-2">
            <div className="flex flex-col gap-2 text-[1.1875rem]">
              <h3 className="text-3xl leading-[1.1] font-extrabold tracking-[-0.02em] text-navy">{job.title}</h3>
              {job.place && <p>{job.link ? <a href={job.link} target="_blank" rel="noopener noreferrer" className="text-link">{job.place}</a> : job.place}</p>}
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
  const { lang, t } = useCopy()
  return (
    <section id="work" className={`${ASIDE} flex flex-col gap-14 bg-sand py-18 min-[1001px]:gap-18 min-[1001px]:py-28`}>
      <Heading>{t.work.title}</Heading>
      {projects.filter((p) => p.image).map((p, i) => (
        <article key={p.name} className={`project flex flex-col gap-x-16 gap-y-8 min-[1001px]:items-center ${i % 2 ? 'min-[1001px]:flex-row-reverse' : 'min-[1001px]:flex-row'}`}>
          <div className="min-w-0 min-[1001px]:flex-[1.7]">
            <Window title={p.name.toLowerCase()} className="shot">
              <img src={p.image?.src} alt={p.image?.alt[lang]} loading="lazy" className="aspect-video w-full object-cover" style={{ objectPosition: p.image?.position }} />
            </Window>
          </div>
          <div className="flex min-w-0 flex-col items-start gap-4 min-[1001px]:flex-1">
            <h3 className="text-[clamp(32px,3.4vw,3rem)] leading-none font-extrabold tracking-[-0.03em] text-navy">{p.name}</h3>
            <p className="max-w-[26em] text-xl leading-normal text-pretty">{p.description[lang]}</p>
            <p className="text-lg font-bold text-navy">{p.stack}</p>
            {p.link && <a href={p.link} target="_blank" rel="noopener noreferrer" className="text-link py-2.5 text-lg font-medium text-navy">{t.work.repository}<span className="sr-only">: {p.name}</span></a>}
          </div>
        </article>
      ))}
    </section>
  )
}

export function About() {
  const { t } = useCopy()
  return (
    <section id="about" className={`${ASIDE} flex flex-col gap-x-16 gap-y-8 py-18 min-[1001px]:flex-row min-[1001px]:py-28`}>
      <div className="min-w-0 flex-1">
        <div className="mx-auto flex max-w-92 flex-col items-center gap-8 text-center min-[1001px]:mx-0">
          <Heading size="text-[clamp(38px,4.3vw,60px)] min-[2000px]:text-[76px]">
            <span className="block whitespace-nowrap">{t.about.title}</span>
            <span className="my-[0.08em] block text-[0.62em] text-orange">&amp;</span>
            <span className="block whitespace-nowrap">{t.about.pets.title}</span>
          </Heading>
          <Pets />
        </div>
      </div>
      <div className="flex flex-[1.35] flex-col min-[1001px]:self-center gap-5 text-xl leading-[1.55] text-pretty">
        <p className="max-w-[32em]">{t.about.text}</p>
        <p className="max-w-[32em]">{t.about.personal}</p>
      </div>
    </section>
  )
}

export function Contact({ companion, mood }: { companion: Companion; mood: Mood }) {
  const { t } = useCopy()
  const caption = mood === 'pouring' || mood === 'fresh' ? t.contact[mood] : t.contact.offer
  const busy = mood === 'pouring' || mood === 'fresh'
  const link = 'text-link decoration-orange! py-2.5'
  return (
    <section id="contact" className="on-navy gutter relative flex flex-col gap-14 bg-navy py-16 text-paper md:flex-row md:items-center">
      <div ref={companion.ref('sea')} aria-hidden className="pointer-events-none absolute inset-0 hidden min-[1001px]:block">
        <canvas ref={companion.ref('river')} className="absolute" />
      </div>
      <div className="relative flex min-w-0 flex-1 flex-col items-start gap-7">
        <Heading className="text-paper">{t.contact.title}</Heading>
        <p className="max-w-[25em] text-[1.3125rem] leading-normal text-sand">{t.contact.text}</p>
        <CopyEmail />
        <div className="flex flex-wrap gap-x-8 gap-y-1.5 pt-3 text-xl font-medium">
          <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className={link}>LinkedIn</a>
          <a href={links.github} target="_blank" rel="noopener noreferrer" className={link}>GitHub</a>
          <CvMenu label={t.contact.cv} className="decorated py-2.5" />
        </div>
      </div>
      <div className="relative flex w-full max-w-[410px] flex-col gap-4.5 min-[768px]:max-w-[300px] min-[1001px]:max-w-[clamp(270px,min((100svh-230px)*0.713,30vw),410px)] min-[2000px]:max-w-[clamp(270px,calc((100svh-230px)*0.713),500px)]">
        {/* The mate comes back to this spot. */}
        <div ref={companion.ref('end')} className="w-full" style={{ aspectRatio: MATE_WINDOW_RATIO }} />
        <div className="flex flex-col items-start gap-2.5 text-lg">
          {/* Every caption takes up its place, so the page never changes height while water is poured. */}
          <p className="sr-only" aria-live="polite">{caption}</p>
          <p aria-hidden className="grid whitespace-nowrap">
            {[t.contact.offer, t.contact.pouring, t.contact.fresh].map((line) => (
              <span key={line} className={`col-start-1 row-start-1 ${line === caption ? '' : 'invisible'}`}>{line}</span>
            ))}
          </p>
          <button type="button" aria-disabled={busy} onClick={busy ? undefined : companion.pour} className="btn min-h-[46px] border-[1.5px] border-paper bg-navy px-4.5 font-semibold! transition-opacity duration-300 aria-disabled:cursor-default aria-disabled:opacity-40">{t.contact.pour}</button>
        </div>
      </div>
    </section>
  )
}
