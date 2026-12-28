import type { ReactNode, Ref } from 'react'

export function TitleBar({ children, ref }: { children: ReactNode; ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className="relative z-1 flex items-center gap-3 border-b-[1.5px] border-navy bg-paper px-3 py-[9px] text-[15px] font-semibold text-navy">
      <span aria-hidden className="stripes" />
      {children}
      <span aria-hidden className="stripes" />
    </div>
  )
}

export function Window({ title, className = '', children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <div className={`window ${className}`}>
      <TitleBar>{title}</TitleBar>
      {children}
    </div>
  )
}
