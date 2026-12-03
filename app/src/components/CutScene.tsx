import { useImperativeHandle, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent, Ref } from 'react'
import { blockSquares, fitScale, START_VIEW } from '../lib/cubeCut'
import type { Blocks, Square, V2, V3, View } from '../lib/cubeCut'

/**
 * A cube of small cubes, drawn as plain SVG from lib/cubeCut.ts. The small cubes, the ghost cube and the one
 * breaking come from the page; turning the cube (drag, the arrow keys, or the page's turn buttons) is kept
 * here. A tap (a press that hardly moves) on a square is passed to the page with the square tapped.
 */

export interface CutHandle {
  reset(): void
  turn(deg: number): void
}

interface Props {
  n: number
  blocks: Blocks
  ghost: V3 | null
  /** Whether the ghost cell is inside the n × n × n box, so + may put a cube there. */
  ghostOk: boolean
  /** The small cube being broken: it shakes and fades before the page removes it. */
  breaking: string | null
  painted: boolean
  /** Marks the small cube under the mouse, for the hammer. */
  aim: boolean
  label: string
  onTap(square: Square | null): void
  ref?: Ref<CutHandle>
}

const clamp = (x: number) => Math.max(-80, Math.min(80, x))
/** How far a press may move, in pixels, and still count as a tap rather than a turn. */
const TAP_SLOP = 6

export function CutScene({ n, blocks, ghost, ghostOk, breaking, painted, aim, label, onTap, ref }: Props) {
  const [view, setView] = useState<View>(START_VIEW)
  const [hover, setHover] = useState<string | null>(null)
  const drag = useRef<({ x: number; y: number; moved: boolean } & View) | null>(null)

  useImperativeHandle(
    ref,
    () => ({
      reset: () => setView(START_VIEW),
      turn: (deg) => setView((v) => ({ ...v, yaw: v.yaw + deg })),
    }),
    [],
  )

  const squares = useMemo(() => blockSquares(blocks, n, view, ghost), [blocks, n, view, ghost])
  const s = fitScale(n)
  const pts = (ps: V2[]) => ps.map(([x, y]) => `${(x * s).toFixed(1)},${(y * s).toFixed(1)}`).join(' ')

  /** The square under the pointer (the stage holds the pointer while pressed, so look it up by position). */
  const squareAt = (e: PointerEvent<HTMLDivElement>): Square | null => {
    const el = document.elementFromPoint(e.clientX, e.clientY)
    const i = el instanceof SVGPolygonElement ? el.dataset.i : undefined
    return i === undefined ? null : squares[Number(i)]
  }

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    drag.current = { x: e.clientX, y: e.clientY, moved: false, ...view }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) {
      if (aim && e.pointerType === 'mouse') {
        const q = squareAt(e)
        setHover(q && q.kind !== 'ghost' ? q.cell : null)
      }
      return
    }
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > TAP_SLOP) d.moved = true
    if (d.moved) setView({ yaw: d.yaw + (e.clientX - d.x) * 0.6, pitch: clamp(d.pitch + (e.clientY - d.y) * 0.45) })
  }
  const onUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    drag.current = null
    if (d && !d.moved) onTap(squareAt(e))
  }
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step: Record<string, [number, number]> = { ArrowLeft: [15, 0], ArrowRight: [-15, 0], ArrowUp: [0, -15], ArrowDown: [0, 15] }
    const st = step[e.key]
    if (!st) return
    e.preventDefault()
    setView((v) => ({ yaw: v.yaw + st[0], pitch: clamp(v.pitch + st[1]) }))
  }

  const cls = (q: Square) => {
    if (q.kind === 'ghost') return `cut-ghost${ghostOk ? '' : ' no'}`
    const look = q.kind === 'outer' ? (painted ? 'paint' : 'plain') : q.kind === 'inner' ? 'new' : 'add'
    return `cut-sq ${look} ${q.light}${q.cell === breaking ? ' boom' : aim && q.cell === hover ? ' aim' : ''}`
  }

  return (
    <div
      className={`cut-stage${aim ? ' hammer' : ' adding'}`}
      role="img"
      aria-label={label}
      tabIndex={0}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={() => (drag.current = null)}
      onPointerLeave={() => setHover(null)}
      onKeyDown={onKey}
    >
      <svg viewBox="-180 -180 360 360" aria-hidden>
        {squares.map((q, i) => (
          <polygon key={`${q.cell}:${q.axis}:${q.sign}`} data-i={i} points={pts(q.pts)} className={cls(q)} />
        ))}
      </svg>
    </div>
  )
}
