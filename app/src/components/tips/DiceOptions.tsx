import type { VisualProps } from './index'
import { Dice } from './dice'
import { DICE_OPTIONS } from './examples'

// An open dice and two drawn dice to choose from. Each tap: find the opposite pairs in the net, then
// drop the option showing an opposite pair together, then the option left.
const { net, pairs, good, bad } = DICE_OPTIONS
const S = 22
const X0 = 4
const Y0 = 20
const badPair = pairs.find(([a, b]) => bad.includes(a) && bad.includes(b))!

/** Chapter 11 tip: check the options for opposite pairs. */
export function DiceOptions({ step, label }: VisualProps) {
  return (
    <svg className="tv" viewBox="0 0 300 140" role="img" aria-label={label}>
      {net.map(([r, c, l]) => (
        <g key={l}>
          <rect x={X0 + c * S} y={Y0 + r * S} width={S} height={S} className={step >= 1 ? 'tv-cube-near' : 'tv-cube'} />
          <text x={X0 + c * S + S / 2} y={Y0 + r * S + S / 2 + 6} textAnchor="middle">
            {l}
          </text>
        </g>
      ))}
      <Dice x={94} view={bad} cls={(f) => (step >= 2 && badPair.includes(f) ? 'tv-cube-bad' : 'tv-cube')} />
      <Dice x={200} view={good} cls={() => (step >= 3 ? 'tv-cube-good' : 'tv-cube')} />
      <text x={119} y={112} textAnchor="middle">
        A
      </text>
      <text x={225} y={112} textAnchor="middle">
        B
      </text>
      {step >= 2 && (
        <text x={140} y={112} textAnchor="middle" className="tv-bad-mark">
          ✗
        </text>
      )}
      {step >= 3 && (
        <text x={246} y={112} textAnchor="middle" className="tv-good-mark">
          ✓
        </text>
      )}
      {step >= 1 && (
        <text x={150} y={134} textAnchor="middle" className="tv-label">
          {pairs.map(([a, b]) => `${a} ↔ ${b}`).join(', ')}
        </text>
      )}
    </svg>
  )
}
