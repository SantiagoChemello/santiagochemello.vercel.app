import { createContext, useContext } from 'react'
import { copy, type Lang } from '../data/content'

const KEY = 'lang'
const isLang = (v: unknown): v is Lang => v === 'en' || v === 'es'

/** English, unless the visitor chose otherwise before. */
export function firstLang(): Lang {
  const asked = new URLSearchParams(window.location.search).get('lang')
  if (isLang(asked)) return asked
  try {
    const saved = localStorage.getItem(KEY)
    if (isLang(saved)) return saved
  } catch { /* storage can be blocked */ }
  return 'en'
}

export function rememberLang(lang: Lang) {
  try { localStorage.setItem(KEY, lang) } catch { /* storage can be blocked */ }
}

export const LangContext = createContext<Lang>('en')

export function useCopy() {
  const lang = useContext(LangContext)
  return { lang, t: copy[lang] }
}
