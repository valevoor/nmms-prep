import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { setLocale, useLocale, useT } from '../lib/i18n'
import { endTour, nextTourStep, startTourIfNew, TOUR_STEPS, useTourStep } from '../lib/tour'

/** What each step after the language sheet points at, on Home's MAT or SAT tab. */
const TARGETS = ['.test-switch', '.mock-link', '.chapter-list li:first-child']

/** The step dots, which say "Step 2 of 4" to a screen reader. */
function Dots({ step }: { step: number }) {
  const t = useT()
  return (
    <span className="tour-dots" role="img" aria-label={t.tour.step(step + 1, TOUR_STEPS)}>
      {Array.from({ length: TOUR_STEPS }, (_, i) => (
        <span key={i} className={i === step ? 'on' : undefined} />
      ))}
    </span>
  )
}

/** Step 0: a sheet from the foot of the screen to pick the language before reading anything else. */
function LanguageSheet() {
  const t = useT()
  const locale = useLocale()
  const title = useId()
  const next = useRef<HTMLButtonElement>(null)
  useEffect(() => next.current?.focus(), [])
  return (
    <div className="tour-layer tour-dim">
      <div className="tour-sheet" role="dialog" aria-modal="true" aria-labelledby={title}>
        <button type="button" className="tour-close" aria-label={t.tour.close} onClick={endTour}>
          ✕
        </button>
        {/* Both languages, as the student may not read the one showing. */}
        <h2 className="tour-big" id={title}>
          <span lang="kn">ನಮಸ್ಕಾರ!</span> <span lang="en">Welcome!</span>
        </h2>
        <p className="tour-body">
          <span lang="en">Choose your language</span> · <span lang="kn">ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆರಿಸಿ</span>
        </p>
        <div className="tour-langs" role="radiogroup" aria-label={t.settings.language}>
          {(
            [
              ['en', 'English'],
              ['kn', 'ಕನ್ನಡ'],
            ] as const
          ).map(([l, name]) => (
            <button
              key={l}
              type="button"
              role="radio"
              aria-checked={locale === l}
              className={`btn btn-lg tour-lang${locale === l ? ' on' : ''}`}
              lang={l}
              onClick={() => setLocale(l)}
            >
              {name}
            </button>
          ))}
        </div>
        <p className="muted tour-small">{t.tour.langLater}</p>
        <div className="tour-foot">
          <Dots step={0} />
          <button ref={next} type="button" className="btn btn-primary" onClick={nextTourStep}>
            {t.tour.next}
          </button>
        </div>
      </div>
    </div>
  )
}

/** Steps 1 on: dims the page around one control, with a note beside it. */
function Spotlight({ step, sat }: { step: number; sat: boolean }) {
  const t = useT()
  const title = useId()
  const next = useRef<HTMLButtonElement>(null)
  const sel = TARGETS[step - 1]
  // Where the control is on screen, kept with its selector so a step never uses the last step's box.
  const [found, setFound] = useState<{ sel: string; rect: DOMRect } | null>(null)
  const rect = found?.sel === sel ? found.rect : null

  useLayoutEffect(() => {
    const el = document.querySelector(sel)
    if (!el) return
    const r = el.getBoundingClientRect()
    if (r.top < 0 || r.bottom > window.innerHeight) el.scrollIntoView({ block: 'center' })
    const measure = () => setFound({ sel, rect: el.getBoundingClientRect() })
    measure()
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, { passive: true })
    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure)
    }
  }, [sel])

  useEffect(() => next.current?.focus(), [step])

  const notes = [
    [t.tour.switchTitle, t.tour.switchBody],
    [t.tour.mockTitle, t.tour.mockBody],
    sat ? [t.tour.topicTitle, t.tour.topicBody] : [t.tour.chapterTitle, t.tour.chapterBody],
  ]
  const [head, body] = notes[step - 1]
  const last = step === TOUR_STEPS - 1

  // The note goes on the side of the control with more room, as wide as fits up to 380px.
  const vw = window.innerWidth
  const vh = window.innerHeight
  const width = Math.min(vw - 24, 380)
  const pad = 6
  let place: CSSProperties = { left: (vw - width) / 2, bottom: 16, width }
  let arrow: CSSProperties | undefined
  let below = true
  if (rect) {
    below = vh - rect.bottom >= rect.top
    const mid = rect.left + rect.width / 2
    const left = Math.min(Math.max(mid - width / 2, 12), vw - width - 12)
    place = below ? { left, top: rect.bottom + pad + 14, width } : { left, bottom: vh - rect.top + pad + 14, width }
    arrow = { left: Math.min(Math.max(mid - left - 12, 16), width - 40) }
  }

  return (
    <div className="tour-layer">
      {rect ? (
        <div
          className="tour-hole"
          style={{ left: rect.left - pad, top: rect.top - pad, width: rect.width + 2 * pad, height: rect.height + 2 * pad }}
        />
      ) : (
        <div className="tour-layer tour-dim" />
      )}
      <div className="tour-note" style={place} role="dialog" aria-modal="true" aria-labelledby={title}>
        {arrow && <span className={`tour-arrow ${below ? 'up' : 'down'}`} style={arrow} aria-hidden />}
        <h2 className="tour-title" id={title}>
          {head}
        </h2>
        <p className="tour-body">{body}</p>
        <div className="tour-foot">
          <Dots step={step} />
          {!last && (
            <button type="button" className="btn btn-ghost tour-skip" onClick={endTour}>
              {t.tour.skip}
            </button>
          )}
          <button ref={next} type="button" className="btn btn-primary" onClick={nextTourStep}>
            {last ? t.tour.done : t.tour.next}
          </button>
        </div>
      </div>
    </div>
  )
}

/**
 * The first-use tour on Home: pick a language, then the MAT / SAT tabs, the Mock exam button and the first
 * chapter (or SAT topic). Opens by itself on a device that hasn't seen it (lib/tour.ts).
 */
export function Tour({ sat }: { sat: boolean }) {
  const step = useTourStep()
  useEffect(startTourIfNew, [])
  useEffect(() => {
    if (step === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') endTour()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [step])
  if (step === null) return null
  return step === 0 ? <LanguageSheet /> : <Spotlight step={step} sat={sat} />
}
