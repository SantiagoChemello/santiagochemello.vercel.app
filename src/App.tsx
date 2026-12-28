import { useEffect, useState, useSyncExternalStore } from 'react'
import { LangSwitch } from './components/LangSwitch'
import { Hero } from './components/Hero'
import { MateWindow } from './components/MateWindow'
import { About, Contact, Experience, Work } from './components/Sections'
import { copy, type Lang } from './data/content'
import { Companion } from './lib/companion'
import { firstLang, LangContext, rememberLang } from './lib/lang'

export default function App() {
  const [companion] = useState(() => new Companion())
  const mood = useSyncExternalStore(companion.subscribe, companion.getMood)
  const [lang, setLang] = useState(firstLang)
  useEffect(() => companion.start(), [companion])
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = copy[lang].meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', copy[lang].meta.description)
  }, [lang])
  const choose = (next: Lang) => {
    setLang(next)
    rememberLang(next)
  }

  return (
    <LangContext value={lang}>
      {/* overflow-clip, not hidden: the mate's layer is sticky. */}
      <div ref={companion.ref('root')} id="home" className="relative overflow-clip bg-paper">
        <LangSwitch lang={lang} onChange={choose} />
        <MateWindow companion={companion} mood={mood} />
        <div ref={companion.ref('trailLayer')} aria-hidden className="pointer-events-none sticky top-0 z-40 h-0">
          <div ref={companion.ref('trail')} className="absolute top-0 left-0 size-2.5 rounded-full border-2 border-orange opacity-0" />
        </div>
        <main>
          <Hero companion={companion} />
          <Experience />
          <Work />
          <About />
          <Contact companion={companion} mood={mood} />
        </main>
      </div>
    </LangContext>
  )
}
