// Shared by the Dice tip pictures: a dice drawn showing its top, its front (lower left) and its right.
const S = 50 // side of the front square
const D: [number, number] = [28, -24] // one step back, for the top and right faces
export const DICE_Y = 40
/** How wide one drawn dice is. */
export const DICE_W = S + D[0]

type Pt = [number, number]
const poly = (ps: Pt[]) => ps.map((p) => p.join(',')).join(' ')
const mid = (ps: Pt[]): Pt => [ps.reduce((a, p) => a + p[0], 0) / ps.length, ps.reduce((a, p) => a + p[1], 0) / ps.length]

/** The top, front and right faces of the dice whose front square starts at x. */
function faces(x: number, y: number): Pt[][] {
  const [dx, dy] = D
  const front: Pt[] = [[x, y], [x + S, y], [x + S, y + S], [x, y + S]]
  const top: Pt[] = [[x, y], [x + dx, y + dy], [x + S + dx, y + dy], [x + S, y]]
  const right: Pt[] = [[x + S, y], [x + S + dx, y + dy], [x + S + dx, y + S + dy], [x + S, y + S]]
  return [top, front, right]
}

/**
 * One dice at x showing `view` ([top, front, right]); `cls` gives each face's class
 * (tv-cube, or tv-cube-lit / -near / -good / -bad to light it).
 */
export function Dice({ x, view, cls, y = DICE_Y }: { x: number; view: readonly string[]; cls: (face: string) => string; y?: number }) {
  return (
    <g strokeLinejoin="round">
      {faces(x, y).map((ps, j) => {
        const [cx, cy] = mid(ps)
        return (
          <g key={j}>
            <polygon points={poly(ps)} className={cls(view[j])} />
            <text x={cx} y={cy + 6} textAnchor="middle">
              {view[j]}
            </text>
          </g>
        )
      })}
    </g>
  )
}
