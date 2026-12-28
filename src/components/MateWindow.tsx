import type { Companion, Mood } from '../lib/companion'
import { MATE_BOX } from '../lib/mate'
import { TitleBar } from './Window'

const LAYERS = [
  ['back', '#172A43'], ['body', '#F3F0E8'], ['accent', '#FF7629'], ['yerba', '#A3C25E'], ['water', '#A9D3EE'],
] as const

/** The mate and its refill prompt. They live in a layer that sticks to the top of the window. */
export function MateWindow({ companion, mood }: { companion: Companion; mood: Mood }) {
  return (
    <div ref={companion.ref('layer')} className="sticky top-0 z-10 h-0">
      <section
        ref={companion.ref('win')}
        aria-label="mate.txt"
        onPointerDown={companion.hold}
        onPointerMove={companion.drag}
        onPointerUp={companion.release}
        onPointerCancel={companion.release}
        className="absolute top-0 left-0 cursor-grab touch-pan-y overflow-hidden rounded-md border-[1.5px] border-transparent outline-[1.5px] outline-transparent"
      >
        <TitleBar ref={companion.ref('bar')}>mate.txt</TitleBar>
        <div
          ref={companion.ref('inner')}
          role="img"
          aria-label="A mate with its metal straw, drawn in text characters and slowly turning"
          className="ascii origin-top-left"
          style={{ width: MATE_BOX.width, height: MATE_BOX.height }}
        >
          {LAYERS.map(([part, color]) => <pre key={part} ref={companion.ref(part)} aria-hidden style={{ color }} />)}
        </div>
        <button
          ref={companion.ref('tap')}
          type="button"
          onClick={companion.tapMate}
          aria-label="Pour water into the mate"
          className="absolute inset-x-0 top-10 bottom-0 hidden"
        />
      </section>

      <section ref={companion.ref('ask')} aria-label="Mate refill" className="ask window invisible absolute w-53 opacity-0">
        <p aria-live="polite" className="px-4 pt-3.5 pb-3 text-[17px] leading-snug font-medium text-navy">
          {mood === 'fresh' ? 'Good as new.' : 'This mate is losing its flavor.'}
        </p>
        {mood !== 'fresh' && (
          <div className="flex border-t-[1.5px] border-navy text-base text-navy">
            <button type="button" onClick={companion.pour} className="min-h-[46px] flex-1 border-r-[1.5px] border-navy bg-orange font-bold">Pour water</button>
            <button type="button" onClick={companion.later} className="min-h-[46px] px-3.5 font-medium">Later</button>
          </div>
        )}
      </section>
    </div>
  )
}
