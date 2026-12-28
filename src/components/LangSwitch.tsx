import type { Lang } from '../data/content'

const LANGS: { code: Lang; label: string }[] = [
  { code: 'es', label: 'Español' },
  { code: 'en', label: 'English' },
]

export function LangSwitch({ lang, onChange }: { lang: Lang; onChange: (lang: Lang) => void }) {
  return (
    <div className="absolute top-3 right-[clamp(8px,2vw,28px)] z-13 flex text-base font-semibold text-navy min-[1001px]:text-paper">
      {LANGS.map(({ code, label }) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-label={label}
          aria-pressed={lang === code}
          onClick={() => onChange(code)}
          className="lang size-11"
        >
          <span>{code.toUpperCase()}</span>
        </button>
      ))}
    </div>
  )
}
