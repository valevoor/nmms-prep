import type { VisualProps } from './index'
import { Dice } from './dice'
import { DICE_SEEN } from './examples'

// The three views of one dice (book Ch 11 Q2). Each tap: find the face asked about, light the faces
// seen next to it, then the one face never seen with it, which is its opposite.
const { views, of, opposite } = DICE_SEEN
const NEXT = [...new Set(views.filter((v) => v.includes(of)).flatMap((v) => v.filter((f) => f !== of)))]
const LABELS = ['', '', `${of}: ${NEXT.join(', ')}`, `${opposite} ↔ ${of}`]

/** Chapter 11 tip: faces seen together are never opposite. */
export function DiceSeen({ step, label }: VisualProps) {
  const cls = (v: readonly string[]) => (f: string) => {
    if (step >= 1 && f === of) return 'tv-cube-lit'
    if (step >= 2 && v.includes(of)) return 'tv-cube-near'
    if (step >= 3 && f === opposite) return 'tv-cube-good'
    return 'tv-cube'
  }
  return (
    <svg className="tv" viewBox="0 0 300 140" role="img" aria-label={label}>
      {views.map((v, i) => (
        <Dice key={i} x={8 + i * 100} view={v} cls={cls(v)} />
      ))}
      {step > 1 && (
        <text x={150} y={128} textAnchor="middle" className="tv-label">
          {LABELS[step]}
        </text>
      )}
    </svg>
  )
}
