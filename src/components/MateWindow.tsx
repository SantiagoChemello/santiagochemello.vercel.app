import type { Companion, Mood } from '../lib/companion'
import { useCopy } from '../lib/lang'
import { TitleBar } from './Window'

/**
 * The mate and its refill prompt. On wide screens they live in a layer that sticks to the top of
 * the window; on small ones the layer is part of the page, so it scrolls with it by itself.
 */
export function MateWindow({ companion, mood }: { companion: Companion; mood: Mood }) {
  const { t } = useCopy()
  return (
    <div className="absolute inset-x-0 top-0 z-10 h-0 min-[1001px]:sticky">
      <section
        ref={companion.ref('win')}
        aria-label="mate.txt"
        onPointerDown={companion.hold}
        onPointerMove={companion.drag}
        onPointerUp={companion.release}
        onPointerCancel={companion.release}
        className="absolute top-0 left-0 cursor-grab touch-pan-y [contain:strict] overflow-hidden rounded-md border-[1.5px] border-transparent outline-[1.5px] outline-transparent"
      >
        <TitleBar ref={companion.ref('bar')}>mate.txt</TitleBar>
        <div
          ref={companion.ref('inner')}
          role="img"
          aria-label={t.mate.label}
          className="absolute inset-x-0 top-[41px] bottom-0"
        >
          <canvas ref={companion.ref('mate')} className="absolute inset-0 size-full" />
        </div>
        <button
          ref={companion.ref('tap')}
          type="button"
          onClick={companion.tapMate}
          aria-label={t.mate.tap}
          className="absolute inset-x-0 top-10 bottom-0 hidden"
        />
      </section>

      <section ref={companion.ref('ask')} aria-label={t.mate.refill} className="ask window absolute w-53">
        <p aria-live="polite" className="px-4 pt-3.5 pb-3 text-[17px] leading-snug font-medium text-navy">
          {mood === 'fresh' ? t.mate.fresh : t.mate.ask}
        </p>
        {mood !== 'fresh' && (
          <div className="flex border-t-[1.5px] border-navy text-base text-navy">
            <button type="button" onClick={companion.pour} className="min-h-[46px] flex-1 border-r-[1.5px] border-navy bg-orange font-bold">{t.mate.pour}</button>
            <button type="button" onClick={companion.later} className="min-h-[46px] px-3.5 font-medium">{t.mate.later}</button>
          </div>
        )}
      </section>
    </div>
  )
}
