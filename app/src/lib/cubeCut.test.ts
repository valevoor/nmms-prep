import { describe, expect, it } from 'vitest'
import { blockSquares, cellKey, CUT_SIZES, faceCounts, fitScale, hiddenCount, inBox, neighbour, paintedFaces, project, START_VIEW, wholeCube } from './cubeCut'
import type { V3 } from './cubeCut'

describe('the whole cube', () => {
  it('has n³ small cubes: 8 with 3 painted faces, 12(n − 2) with 2, 6(n − 2)² with 1 and (n − 2)³ with none', () => {
    for (const n of CUT_SIZES) {
      const b = wholeCube(n)
      expect(b.size).toBe(n ** 3)
      expect(faceCounts(b, n)).toEqual([(n - 2) ** 3, 6 * (n - 2) ** 2, 12 * (n - 2), 8])
      expect(hiddenCount(b)).toBe((n - 2) ** 3)
    }
  })

  it('counts painted faces by where a small cube sits', () => {
    expect(paintedFaces([0, 0, 0], 3)).toBe(3)
    expect(paintedFaces([1, 0, 0], 3)).toBe(2)
    expect(paintedFaces([1, 1, 0], 3)).toBe(1)
    expect(paintedFaces([1, 1, 1], 3)).toBe(0)
    expect(paintedFaces([0, 0, 0], 1)).toBe(6)
  })
})

describe('the starting view', () => {
  it('looks at the top, the front and the right side', () => {
    const facing = (v: V3) => project(v, START_VIEW)[2] > 0
    expect(facing([0, 1, 0])).toBe(true)
    expect(facing([0, 0, 1])).toBe(true)
    expect(facing([1, 0, 0])).toBe(true)
    expect(project([0, 1, 0], START_VIEW)[1]).toBeLessThan(project([0, -1, 0], START_VIEW)[1])
  })

  it('shows 3 painted faces of the whole cube, n² squares each', () => {
    for (const n of CUT_SIZES) {
      const s = blockSquares(wholeCube(n), n, START_VIEW)
      expect(s.length).toBe(3 * n * n)
      expect(s.every((q) => q.kind === 'outer')).toBe(true)
    }
  })

  it('fits the cube and a ghost cube outside it in the picture', () => {
    for (const n of CUT_SIZES) {
      const b = wholeCube(n)
      const sc = fitScale(n)
      for (const view of [START_VIEW, { yaw: 45, pitch: 35 }, { yaw: -135, pitch: -60 }]) {
        const s = blockSquares(b, n, view, [n, n - 1, n - 1])
        for (const q of s) for (const [x, y] of q.pts) expect(Math.max(Math.abs(x), Math.abs(y)) * sc).toBeLessThan(180)
      }
    }
  })
})

describe('breaking and adding', () => {
  it('breaking the front corner shows 3 faces that were inside, and the cubes behind them', () => {
    const n = 3
    const b = wholeCube(n)
    b.delete(cellKey([2, 2, 2]))
    const s = blockSquares(b, n, START_VIEW)
    // 27 squares less the corner's 3, plus the 3 inner faces of its neighbours.
    expect(s.length).toBe(27)
    expect(s.filter((q) => q.kind === 'inner').length).toBe(3)
    expect(faceCounts(b, n)).toEqual([1, 6, 12, 7])
  })

  it('draws far cubes first: the inner faces come after the far painted squares they sit in front of', () => {
    const n = 3
    const b = wholeCube(n)
    b.delete(cellKey([2, 2, 2]))
    const s = blockSquares(b, n, START_VIEW)
    const firstInner = s.findIndex((q) => q.kind === 'inner')
    expect(s.findIndex((q) => q.cell === cellKey([0, 2, 0]))).toBeGreaterThanOrEqual(0)
    expect(s.slice(firstInner).some((q) => q.cell === cellKey([0, 2, 0]))).toBe(false)
  })

  it('finds the middle cube once it can be seen', () => {
    const n = 3
    const b = wholeCube(n)
    b.delete(cellKey([1, 1, 2]))
    expect(hiddenCount(b)).toBe(0)
    const s = blockSquares(b, n, START_VIEW)
    expect(s.some((q) => q.cell === cellKey([1, 1, 1]) && q.kind === 'inner')).toBe(true)
  })

  it('an added cube is drawn as added, never painted, and is not counted with the big cube', () => {
    const n = 2
    const b = wholeCube(n)
    b.delete(cellKey([1, 1, 1]))
    b.set(cellKey([1, 1, 1]), 'added')
    const s = blockSquares(b, n, START_VIEW)
    expect(s.filter((q) => q.cell === cellKey([1, 1, 1])).every((q) => q.kind === 'added')).toBe(true)
    expect(faceCounts(b, n)).toEqual([0, 0, 0, 7])
  })

  it('the ghost sits on the tapped face, and only inside the box may be filled', () => {
    expect(neighbour([2, 1, 1], 0, 1)).toEqual([3, 1, 1])
    expect(inBox([3, 1, 1], 3)).toBe(false)
    expect(inBox([2, 2, 2], 3)).toBe(true)
    const s = blockSquares(wholeCube(3), 3, START_VIEW, [1, 3, 1])
    const ghost = s.filter((q) => q.kind === 'ghost')
    expect(ghost.length).toBe(3)
    // On top of the cube, so drawn after the top squares under it.
    expect(s.indexOf(ghost[0])).toBeGreaterThan(s.findIndex((q) => q.cell === cellKey([1, 2, 1])))
  })
})
