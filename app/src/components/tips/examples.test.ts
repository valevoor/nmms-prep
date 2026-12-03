import { describe, expect, it } from 'vitest'
import { applyOp } from '../../lib/series'
import { BODMAS, CHECK, DICE_OPTIONS, DICE_ROUND, DICE_SAME, DICE_SEEN, DICE_SEVEN, DICE_TWO, DOUBLING, HOP, SHRINK, SQUARES, ZIGZAG } from './examples'
import dice from '../../data/mat/dice.json'
import { canShow, diceShowing, foldNet } from '../../lib/generators/dice'
import type { Pose, View } from '../../lib/generators/dice'

const follows = (v: number[], ops: string[]) => v.slice(1).every((x, i) => applyOp(v[i], ops[i]) === x)

describe('tip visual examples', () => {
  it('hop: every gap is the same', () => {
    const v = [...HOP.terms, HOP.answer]
    expect(follows(v, v.slice(1).map(() => HOP.op))).toBe(true)
  })

  it('squares and doubling', () => {
    expect(SQUARES).toEqual(SQUARES.map((_, i) => (i + 1) ** 2))
    expect(follows(DOUBLING.values, DOUBLING.values.slice(1).map(() => DOUBLING.op))).toBe(true)
  })

  it('shrink: ÷ one way, × the other', () => {
    expect(follows(SHRINK.values, SHRINK.ops)).toBe(true)
    expect(follows([...SHRINK.values].reverse(), SHRINK.flippedOps)).toBe(true)
  })

  it('zig-zag splits into two series', () => {
    const odd = ZIGZAG.values.filter((_, i) => i % 2 === 0)
    const even = ZIGZAG.values.filter((_, i) => i % 2 === 1)
    expect(follows(odd, odd.slice(1).map(() => ZIGZAG.oddOp))).toBe(true)
    expect(follows(even, even.slice(1).map(() => ZIGZAG.evenOp))).toBe(true)
  })

  it('check: the wrong answer fits the earlier gaps but not the next one', () => {
    const v = CHECK.values
    expect(follows(v, v.slice(1).map(() => CHECK.op))).toBe(true)
    const tried = v.with(CHECK.blank, CHECK.wrong)
    expect(follows(tried.slice(0, CHECK.blank + 1), CHECK.wrongOps)).toBe(true)
    // The next gap would have to be +4 to keep the pattern going.
    expect(applyOp(CHECK.wrong, '+4')).not.toBe(v[CHECK.blank + 1])
  })

  it('order of operations: ÷ first, then + and − from the left', () => {
    const { nums, ops, first, answer } = BODMAS
    expect(ops[first]).toBe('÷')
    expect(nums[first] % nums[first + 1]).toBe(0)
    // Every other sign is + or −, so after the ÷ the line is worked left to right.
    const rest = [...nums.slice(0, first), nums[first] / nums[first + 1], ...nums.slice(first + 2)]
    const restOps = ops.filter((_, i) => i !== first)
    expect(restOps.every((s) => s === '+' || s === '−')).toBe(true)
    expect(rest.slice(1).reduce((acc, n, i) => (restOps[i] === '+' ? acc + n : acc - n), rest[0])).toBe(answer)
  })

  it('dice: the one face never seen with 5 is the book answer to Q2', () => {
    const { views, of, opposite } = DICE_SEEN
    const next = new Set(views.filter((v) => v.includes(of)).flatMap((v) => v.filter((f) => f !== of)))
    expect([...next].sort()).toEqual(['2', '3', '4', '6'])
    const left = ['1', '2', '3', '4', '5', '6'].filter((f) => f !== of && !next.has(f))
    expect(left).toEqual([opposite])
    const q = dice.questions.find((x) => x.id === 'dice-b02')!
    expect(q.options[q.answer as keyof typeof q.options]).toBe(opposite)
  })

  // Every dice that shows all the views, and the face opposite x on it.
  const fitting = (views: string[][], labels: string[]) => diceShowing(labels, views as View[])
  const opp = (p: Pose, x: string) => {
    const pairs: [keyof Pose, keyof Pose][] = [['U', 'D'], ['F', 'B'], ['L', 'R']]
    for (const [a, b] of pairs) if (p[a] === x) return p[b]
    for (const [a, b] of pairs) if (p[b] === x) return p[a]
  }
  const NUMS = ['1', '2', '3', '4', '5', '6']

  it('dice: the views round one face fit a dice, and the ring gives its opposite pairs', () => {
    const { views, of, ring } = DICE_ROUND
    const ds = fitting(views, NUMS)
    expect(ds.length).toBeGreaterThan(0)
    for (const d of ds) {
      expect(opp(d, ring[0])).toBe(ring[2])
      expect(opp(d, ring[1])).toBe(ring[3])
    }
    // Clockwise from the shared face (top, right, left), the first view then the second.
    expect(views.flatMap((v) => [v[2], v[1]])).toEqual(ring)
    expect(views.every((v) => v[0] === of)).toBe(true)
    const q = dice.questions.find((x) => x.id === 'dice-b01')!
    expect(q.options[q.answer as keyof typeof q.options]).toBe(opp(ds[0], '6'))
  })

  it('dice: two shared faces make the third faces opposite', () => {
    const { views, shared, third } = DICE_TWO
    const ds = fitting(views, NUMS)
    expect(ds.length).toBeGreaterThan(0)
    for (const d of ds) expect(opp(d, third[0])).toBe(third[1])
    expect(views.map((v) => v.filter((f) => !shared.includes(f)))).toEqual(third.map((f) => [f]))
  })

  it('dice: a face in the same place pairs the faces in matching places', () => {
    const { views, fixed } = DICE_SAME
    expect(views.every((v) => v[2] === fixed)).toBe(true)
    const ds = fitting(views, ['A', 'B', 'C', 'D', 'E', 'F'])
    expect(ds.length).toBeGreaterThan(0)
    for (const d of ds) {
      expect(opp(d, views[0][0])).toBe(views[1][0])
      expect(opp(d, views[0][1])).toBe(views[1][1])
    }
  })

  it('dice: a standard dice shows no two faces adding up to 7', () => {
    const sums = (v: string[]) => v.flatMap((a, i) => v.slice(i + 1).map((b) => Number(a) + Number(b)))
    expect(sums(DICE_SEVEN.view)).not.toContain(7)
    expect(sums(DICE_SEVEN.notStandard).filter((s) => s === 7)).toHaveLength(1)
  })

  it('dice: the open dice folds into option B, and option A shows an opposite pair', () => {
    const { net, pairs, good, bad } = DICE_OPTIONS
    const d = foldNet(net)
    for (const [a, b] of pairs) expect(opp(d, a)).toBe(b)
    expect(canShow(d, good as View)).toBe(true)
    expect(canShow(d, bad as View)).toBe(false)
    expect(pairs.filter(([a, b]) => bad.includes(a) && bad.includes(b))).toHaveLength(1)
    expect(pairs.some(([a, b]) => good.includes(a) && good.includes(b))).toBe(false)
  })

  it('dice: a folded net reads as tools/check_dice.ts folds it (Q12: N on top, O left, R right)', () => {
    const d = foldNet([[0, 0, 'M'], [0, 1, 'N'], [0, 2, 'O'], [1, 1, 'P'], [2, 1, 'Q'], [3, 1, 'R']])
    expect(canShow(d, ['N', 'O', 'R'])).toBe(true)
    expect(canShow(d, ['N', 'R', 'O'])).toBe(false)
  })
})
