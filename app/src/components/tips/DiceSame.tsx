import type { VisualProps } from './index'
import { Dice } from './dice'
import { DICE_SAME } from './examples'

// Two views with one face in the same place (book Ch 11 Q3). Each tap: find that face, then pair the
// faces in matching places: the tops, then the fronts.
const { views, fixed } = DICE_SAME
const [top, front] = [0, 1].map((j) => views.map((v) => v[j]))
const LABELS = ['', '', `${top[0]} ↔ ${top[1]}`, `${top[0]} ↔ ${top[1]}, ${front[0]} ↔ ${front[1]}`]

/** Chapter 11 tip: the same face in the same place. */
export function DiceSame({ step, label }: VisualProps) {
  const cls = (f: string) => {
    if (step >= 1 && f === fixed) return 'tv-cube-lit'
    if (step === 2 && top.includes(f)) return 'tv-cube-near'
    if (step >= 3 && front.includes(f)) return 'tv-cube-near'
    if (step >= 3 && top.includes(f)) return 'tv-cube-good'
    return 'tv-cube'
  }
  return (
    <svg className="tv" viewBox="0 0 300 140" role="img" aria-label={label}>
      {views.map((v, i) => (
        <Dice key={i} x={50 + i * 120} view={v} cls={cls} />
      ))}
      {step > 1 && (
        <text x={150} y={128} textAnchor="middle" className="tv-label">
          {LABELS[step]}
        </text>
      )}
    </svg>
  )
}
