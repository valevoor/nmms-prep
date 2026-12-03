import type { VisualProps } from './index'
import { Dice } from './dice'
import { DICE_TWO } from './examples'

// Two views sharing two faces. Each tap: light the shared faces, then the third face of each view,
// then show those two third faces are opposite.
const { views, shared, third } = DICE_TWO

/** Chapter 11 tip: two faces in two views, the third faces are opposite. */
export function DiceTwo({ step, label }: VisualProps) {
  const cls = (f: string) => {
    if (step >= 1 && shared.includes(f)) return 'tv-cube-lit'
    if (step >= 3 && third.includes(f)) return 'tv-cube-good'
    if (step >= 2 && third.includes(f)) return 'tv-cube-near'
    return 'tv-cube'
  }
  return (
    <svg className="tv" viewBox="0 0 300 140" role="img" aria-label={label}>
      {views.map((v, i) => (
        <Dice key={i} x={50 + i * 120} view={v} cls={cls} />
      ))}
      {step >= 3 && (
        <text x={150} y={128} textAnchor="middle" className="tv-label">
          {`${third[0]} ↔ ${third[1]}`}
        </text>
      )}
    </svg>
  )
}
