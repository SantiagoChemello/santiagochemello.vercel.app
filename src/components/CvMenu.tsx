import { ChevronDown } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { links } from '../data/content'

const VERSIONS = [
  { lang: 'en', label: 'English' },
  { lang: 'es', label: 'Español' },
] as const

/** Both versions of the CV, whatever language the page is in. */
export function CvMenu({ label, className = '' }: { label: string; className?: string }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const id = useId()

  useEffect(() => {
    if (!open) return
    const onPointer = (e: PointerEvent) => {
      if (e.target instanceof Node && !box.current?.contains(e.target)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={box} className="relative" onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}>
      <button ref={button} type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className={`flex items-center gap-1.5 font-medium ${className}`}>
        <span className="text-link">{label}</span>
        <ChevronDown aria-hidden size={18} className={`transition-transform duration-250 ${open ? 'rotate-180' : ''}`} />
      </button>
      <ul id={id} hidden={!open} className="cv-menu window absolute top-full left-0 z-20 mt-1.5 min-w-40 text-lg text-navy">
        {VERSIONS.map(({ lang, label: name }) => (
          <li key={lang} className="not-first:border-t-[1.5px] not-first:border-navy">
            <a href={links.cv[lang]} hrefLang={lang} lang={lang} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className="block px-4.5 py-3 font-medium transition-colors duration-200 hover:bg-orange focus-visible:bg-orange">
              {name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
