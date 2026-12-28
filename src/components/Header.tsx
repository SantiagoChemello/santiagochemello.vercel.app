import { useEffect, useState } from 'react'
import { profile } from '../data/content'

const LINKS = ['Experience', 'Work', 'About', 'Contact']
const FORMAT = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Montevideo' })

export function Header() {
  const [clock, setClock] = useState(() => FORMAT.format(new Date()))
  useEffect(() => {
    const timer = setInterval(() => setClock(FORMAT.format(new Date())), 10_000)
    return () => clearInterval(timer)
  }, [])

  return (
    <header className="gutter z-30 flex flex-wrap items-center gap-x-8 border-b-[1.5px] border-navy bg-paper py-1 text-[17px] text-navy md:sticky md:top-0">
      <a href="#home" className="py-3 font-bold">{profile.name}</a>
      <nav aria-label="Main" className="flex basis-full flex-wrap gap-x-5 font-medium md:flex-1 md:basis-0 md:gap-x-[26px]">
        {LINKS.map((name) => <a key={name} href={`#${name.toLowerCase()}`} className="nav-link py-3">{name}</a>)}
      </nav>
      <span className="hidden py-3 tabular-nums md:block">Montevideo {clock}</span>
    </header>
  )
}
