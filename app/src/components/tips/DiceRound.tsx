import type { VisualProps } from './index'
import { Dice } from './dice'
import { DICE_ROUND } from './examples'

// Two views sharing one face (book Ch 11 Q1). Each tap: find the shared face, read the faces round it
// clockwise from both views into a ring, then join the faces two apart, which are opposite.
const { views, of, ring } = DICE_ROUND
const C: [number, number] = [240, 60]
const R = 36
/** The ring, clockwise from the top. */
const AT: [number, number][] = [[0, -R], [R, 0], [0, R], [-R, 0]].map(([dx, dy]) => [C[0] + dx, C[1] + dy])

/** Chapter 11 tip: a face in two views, read round it. */
export function DiceRound({ step, label }: VisualProps) {
  const cls = (f: string) => (step >= 1 && f === of ? 'tv-cube-lit' : step >= 2 ? 'tv-cube-near' : 'tv-cube')
  return (
    <svg className="tv" viewBox="0 0 300 140" role="img" aria-label={label}>
      {views.map((v, i) => (
        <Dice key={i} x={6 + i * 86} view={v} cls={cls} />
      ))}
      {step >= 2 && (
        <g>
          <circle cx={C[0]} cy={C[1]} r={R} className="tv-ring" />
          {step >= 3 && (
            <g className="tv-ring-pair">
              <line x1={AT[0][0]} y1={AT[0][1] + 12} x2={AT[2][0]} y2={AT[2][1] - 12} />
              <line x1={AT[1][0] - 12} y1={AT[1][1]} x2={AT[3][0] + 12} y2={AT[3][1]} />
            </g>
          )}
          <circle cx={C[0]} cy={C[1]} r={12} className="tv-cube-lit" />
          <text x={C[0]} y={C[1] + 6} textAnchor="middle">
            {of}
          </text>
          {ring.map((f, i) => (
            <g key={f}>
              <circle cx={AT[i][0]} cy={AT[i][1]} r={12} className="tv-ring-dot" />
              <text x={AT[i][0]} y={AT[i][1] + 6} textAnchor="middle">
                {f}
              </text>
            </g>
          ))}
        </g>
      )}
      {step >= 3 && (
        <text x={86} y={128} textAnchor="middle" className="tv-label">
          {`${ring[0]} ↔ ${ring[2]}, ${ring[1]} ↔ ${ring[3]}`}
        </text>
      )}
    </svg>
  )
}
