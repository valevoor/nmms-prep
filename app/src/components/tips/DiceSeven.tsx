import type { VisualProps } from './index'
import { Dice } from './dice'
import { DICE_SEVEN } from './examples'

// A standard dice. The first three taps each light a face and add the sum with its opposite face;
// the last shows a dice with two faces adding up to 7 side by side, which can't be a standard dice.
const { view, notStandard } = DICE_SEVEN
const SUMS = view.map((f) => `${f} + ${7 - Number(f)} = 7`)
const bad = notStandard.filter((f) => notStandard.includes(String(7 - Number(f))))

/** Chapter 11 tip: on a standard dice, opposite faces add up to 7. */
export function DiceSeven({ step, label }: VisualProps) {
  const lit = (f: string) => (step >= 1 && step <= 3 && f === view[step - 1] ? 'tv-cube-lit' : 'tv-cube')
  return (
    <svg className="tv" viewBox="0 0 300 140" role="img" aria-label={label}>
      <Dice x={10} view={view} cls={lit} />
      {SUMS.slice(0, Math.min(step, 3)).map((s, i) => (
        <text key={s} x={146} y={40 + i * 28} textAnchor="middle" className="tv-label">
          {s}
        </text>
      ))}
      {step >= 4 && (
        <g>
          <Dice x={206} view={notStandard} cls={(f) => (bad.includes(f) ? 'tv-cube-bad' : 'tv-cube')} />
          <text x={245} y={128} textAnchor="middle" className="tv-bad-mark">
            {`${bad[0]} + ${bad[1]} = 7 ✗`}
          </text>
        </g>
      )}
    </svg>
  )
}
