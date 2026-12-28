import { useEffect, useState, useSyncExternalStore } from 'react'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { MateWindow } from './components/MateWindow'
import { About, Contact, Experience, Work } from './components/Sections'
import { Companion } from './lib/companion'

export default function App() {
  const [companion] = useState(() => new Companion())
  const mood = useSyncExternalStore(companion.subscribe, companion.getMood)
  useEffect(() => companion.start(), [companion])

  return (
    // overflow-clip, not hidden: the header and the mate's layer are sticky.
    <div ref={companion.ref('root')} id="home" className="relative overflow-clip bg-paper">
      <Header />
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
  )
}
