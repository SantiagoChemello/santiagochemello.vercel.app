import { Check, Copy } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { links } from '../data/content'
import { useCopy } from '../lib/lang'

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Older browsers, and pages without clipboard permission.
    const area = document.createElement('textarea')
    area.value = text
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.append(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  }
}

/** Copies the address on click; the note under it says what happened. */
export function CopyEmail() {
  const { t } = useCopy()
  const [result, setResult] = useState<'copied' | 'failed' | null>(null)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copyIt = async () => {
    const ok = await copyText(links.email)
    setResult(ok ? 'copied' : 'failed')
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setResult(null), 2600)
  }
  const Icon = result === 'copied' ? Check : Copy

  return (
    <div className="relative">
      <button
        type="button"
        onClick={copyIt}
        aria-label={`${t.contact.copy}: ${links.email}`}
        className="btn flex! items-center gap-3 bg-orange px-6 py-4 text-left text-[clamp(16px,1.5vw,1.3125rem)] text-navy"
      >
        <span className="wrap-anywhere">{links.email}</span>
        <Icon aria-hidden size={20} className="flex-none" />
      </button>
      <p role="status" className={`absolute top-full left-0 pt-1.5 text-[17px] whitespace-nowrap transition-opacity duration-300 ${result ? 'opacity-100' : 'opacity-0'}`}>
        {result && t.contact[result]}
      </p>
    </div>
  )
}
