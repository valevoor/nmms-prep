/**
 * Cubes cutting (Ch 10) in 3D: an n × n × n cube of small cubes, painted on the outside, that the student
 * breaks apart one small cube at a time (the hammer) or fills back in (the + tool). Drawn as plain SVG (no
 * 3D library): every face of a small cube that has no neighbour on that side and faces the viewer is turned
 * to the view, and the small cubes are drawn from the farthest to the nearest.
 *
 * World axes: x to the right, y up, z towards the viewer. Cells run 0..n−1 on each axis; the drawing is
 * centred on the origin.
 */

export type V3 = [number, number, number]
export type V2 = [number, number]
export const CUT_SIZES = [2, 3, 4, 5]

/** orig: a small cube of the painted big cube; added: one put in with the + tool, so it has no paint. */
export type BlockKind = 'orig' | 'added'
/** The small cubes there now, by `cellKey`. */
export type Blocks = Map<string, BlockKind>

export const cellKey = ([x, y, z]: V3) => `${x},${y},${z}`
export const parseKey = (k: string) => k.split(',').map(Number) as V3

/** The whole n × n × n cube. */
export function wholeCube(n: number): Blocks {
  const b: Blocks = new Map()
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) b.set(cellKey([x, y, z]), 'orig')
  return b
}

export const inBox = (c: V3, n: number) => c.every((v) => v >= 0 && v < n)

/** The cell next to `c` across its face on `axis`, on the `sign` side. */
export function neighbour(c: V3, axis: number, sign: number): V3 {
  const nb: V3 = [...c]
  nb[axis] += sign
  return nb
}

/** How many faces of the small cube at `c` were on the big cube's outside, so painted: 3 at a corner, 0 inside. */
export function paintedFaces(c: V3, n: number) {
  return c.reduce((k, v) => k + (v === 0 ? 1 : 0) + (v === n - 1 ? 1 : 0), 0)
}

/** For the big cube's own small cubes still there: how many have 0, 1, 2 and 3 painted faces. */
export function faceCounts(blocks: Blocks, n: number): [number, number, number, number] {
  const out: [number, number, number, number] = [0, 0, 0, 0]
  for (const [k, kind] of blocks) if (kind === 'orig') out[paintedFaces(parseKey(k), n)]++
  return out
}

/** Small cubes with a neighbour on all 6 sides, so none of their faces can be seen. */
export function hiddenCount(blocks: Blocks) {
  let h = 0
  for (const k of blocks.keys()) {
    const c = parseKey(k)
    if ([0, 1, 2].every((d) => [-1, 1].every((s) => blocks.has(cellKey(neighbour(c, d, s)))))) h++
  }
  return h
}

/** How the cube is turned, in degrees: yaw about the up axis, then pitch (positive looks down on the top). */
export interface View {
  yaw: number
  pitch: number
}
export const START_VIEW: View = { yaw: -32, pitch: 24 }

const RAD = Math.PI / 180

/** A world point turned to the view: screen x right, screen y down, and depth (bigger is nearer). */
export function project(P: V3, { yaw, pitch }: View): V3 {
  const cy = Math.cos(yaw * RAD), sy = Math.sin(yaw * RAD)
  const cp = Math.cos(pitch * RAD), sp = Math.sin(pitch * RAD)
  const x1 = P[0] * cy + P[2] * sy
  const z1 = -P[0] * sy + P[2] * cy
  return [x1, -(P[1] * cp - z1 * sp), P[1] * sp + z1 * cp]
}

/** Which way a square faces, for its shade: light comes from above. */
export type Light = 'top' | 'front' | 'side' | 'bottom'
/** outer: on the big cube's outside (painted); inner: was inside the big cube; added: a cube put in later; ghost: where + will put one. */
export type FaceKind = 'outer' | 'inner' | 'added' | 'ghost'

export interface Square {
  pts: V2[]
  kind: FaceKind
  light: Light
  /** The small cube it belongs to. */
  cell: string
  /** The side of that cube it is on, so + knows which cell is next to it. */
  axis: number
  sign: number
}

const lightOf = (axis: number, sign: number): Light => (axis === 1 ? (sign > 0 ? 'top' : 'bottom') : axis === 2 ? 'front' : 'side')

/**
 * The squares to draw, back to front: the open faces of every small cube that face the viewer, plus the
 * ghost cube (all its front-facing faces) where + would put one. Equal cubes on a grid never cross, so
 * drawing whole cubes from the farthest centre to the nearest is a correct order.
 */
export function blockSquares(blocks: Blocks, n: number, view: View, ghost: V3 | null = null): Square[] {
  const h = n / 2
  const facing = [0, 1, 2].flatMap((d) =>
    [-1, 1]
      .filter((s) => {
        const nrm: V3 = [0, 0, 0]
        nrm[d] = s
        return project(nrm, view)[2] > 0.01
      })
      .map((s) => ({ d, s })),
  )
  const cubes = [...blocks.keys()].map((k) => ({ k, c: parseKey(k), ghost: false }))
  if (ghost) cubes.push({ k: cellKey(ghost), c: ghost, ghost: true })
  const depth = (c: V3) => project([c[0] + 0.5 - h, c[1] + 0.5 - h, c[2] + 0.5 - h], view)[2]
  cubes.sort((a, b) => depth(a.c) - depth(b.c))

  const out: Square[] = []
  for (const { k, c, ghost: isGhost } of cubes) {
    const blockKind = blocks.get(k)
    for (const { d, s } of facing) {
      if (!isGhost && blocks.has(cellKey(neighbour(c, d, s)))) continue
      const at = s > 0 ? c[d] + 1 : c[d]
      const kind: FaceKind = isGhost ? 'ghost' : blockKind === 'added' ? 'added' : at === 0 || at === n ? 'outer' : 'inner'
      const u = (d + 1) % 3
      const v = (d + 2) % 3
      const pts = ([[0, 0], [1, 0], [1, 1], [0, 1]] as V2[]).map(([a, b]): V2 => {
        const P: V3 = [0, 0, 0]
        P[d] = at - h
        P[u] = c[u] + a - h
        P[v] = c[v] + b - h
        const q = project(P, view)
        return [q[0], q[1]]
      })
      out.push({ pts, kind, light: lightOf(d, s), cell: k, axis: d, sign: s })
    }
  }
  return out
}

/** Screen units per cell, so the cube, turned any way and with a ghost cube on its outside, fits a 360-wide square. */
export const fitScale = (n: number) => 160 / (0.87 * n + 1.2)
