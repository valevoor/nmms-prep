import { describe, expect, it } from 'vitest'
import { FORMULA_CARDS, FORMULA_CARDS_KN, FORMULA_TABS, formulaCards } from './formulas'
import type { FormulaLine } from './formulas'
import { getTopic } from './topics'

const isEg = (l: FormulaLine) => typeof l !== 'string'
const text = (l: FormulaLine) => (typeof l === 'string' ? l : l.eg)
const allText = (c: (typeof FORMULA_CARDS_KN)[number]) => [
  c.title,
  ...(c.formulas ?? []),
  ...c.lines.map(text),
  ...(c.after ?? []),
  ...(c.tables ?? []).flat(2),
]
const nums = (s: string) => (s.match(/\d+/g) ?? []).sort()
const card = (id: string) => FORMULA_CARDS.find((c) => c.id === id)!

describe('formula cards', () => {
  it('has cards in every tab, with unique ids', () => {
    for (const t of FORMULA_TABS) expect(formulaCards(t).length).toBeGreaterThan(0)
    expect(new Set(FORMULA_CARDS.map((c) => c.id)).size).toBe(FORMULA_CARDS.length)
  })

  it('links only to chapters that exist', () => {
    for (const c of FORMULA_CARDS) for (const id of c.chapters) expect(getTopic(id), `${c.id} → ${id}`).toBeDefined()
  })

  it('has Kannada for every card, line by line in the same order', () => {
    expect(FORMULA_CARDS_KN.map((c) => c.id)).toEqual(FORMULA_CARDS.map((c) => c.id))
    FORMULA_CARDS.forEach((en, i) => {
      const kn = FORMULA_CARDS_KN[i]
      expect(kn.formulas?.length, en.id).toBe(en.formulas?.length)
      expect(kn.lines.map(isEg), en.id).toEqual(en.lines.map(isEg))
      expect(kn.after?.length, en.id).toBe(en.after?.length)
      expect(
        kn.tables?.map((t) => t.map((r) => r.length)),
        en.id,
      ).toEqual(en.tables?.map((t) => t.map((r) => r.length)))
      // The examples have the same numbers in both languages (Kannada may order them differently).
      en.lines.forEach((l, j) => {
        if (isEg(l)) expect(nums(text(kn.lines[j])), `${en.id} example ${j}`).toEqual(nums(text(l)))
      })
    })
  })

  it('closes every ** it opens', () => {
    for (const c of [...FORMULA_CARDS, ...FORMULA_CARDS_KN]) for (const s of allText(c)) expect(s.split('**').length % 2, `${c.id}: ${s}`).toBe(1)
  })

  it('works out the cube table from its rules', () => {
    const rows = card('cube-cut').tables![0].slice(1)
    const rule = [() => 8, (n: number) => 12 * (n - 2), (n: number) => 6 * (n - 2) ** 2, (n: number) => (n - 2) ** 3, (n: number) => n ** 3]
    rows.forEach((r, i) => [3, 4, 5].forEach((n, j) => expect(Number(r[2 + j]), `${r[0]} n=${n}`).toBe(rule[i](n))))
    // The four kinds add up to every small cube.
    for (const n of [3, 4, 5]) expect(rule.slice(0, 4).reduce((s, f) => s + f(n), 0)).toBe(n ** 3)
  })

  it('gets the worked examples right', () => {
    // Sum 1 + … + n
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (n * (n + 1)) / 2).join(', ')).toBe(text(card('sum').lines[0]))
    // BODMAS: 10 + (6 − 2) × 3 ÷ 2
    expect(10 + ((6 - 2) * 3) / 2).toBe(16)
    // Clock: 4:20 → |30·4 − 5.5·20|
    expect(Math.abs(30 * 4 - 5.5 * 20)).toBe(10)
    // Clock: mirror of 4:45 is 11:60 − 4:45
    expect(11 * 60 + 60 - (4 * 60 + 45)).toBe(7 * 60 + 15)
    // Ranks: 4th from left, 6th from right; 20th of 50 from the other end
    expect(4 + 6 - 1).toBe(9)
    expect(50 - 20 + 1).toBe(31)
    // Age: 5k, 6k; in 6 years 7 : 8 → k = 3
    const k = 3
    expect((5 * k + 6) * 8).toBe((6 * k + 6) * 7)
    // Ratio: 2 : 3 = 4 : x
    const x = (3 * 4) / 2
    expect(x).toBe(6)
    expect(2 * x).toBe(3 * 4)
    // Work together: 1/6 + 1/12 = 1/4
    expect(1 / 6 + 1 / 12).toBeCloseTo(1 / 4)
    // Calendar: 1 Jan 2010 → (9 + 2 + 1) mod 7 = 5 → Friday
    expect(new Date(Date.UTC(2010, 0, 1)).getUTCDay()).toBe((9 + Math.floor(9 / 4) + 1) % 7)
    // Counting: 4 × 4 grid squares, 10 × 10 rectangles in a 4 × 4 grid
    expect(16 + 9 + 4 + 1).toBe(30)
    expect(((4 * 5) / 2) ** 2).toBe(100)
    // Cylinder r = 7, h = 10 with π = 22/7
    const pi = 22 / 7
    expect([2 * pi * 7, pi * 49, pi * 49 * 10, 2 * pi * 49 + 2 * pi * 7 * 10].map(Math.round)).toEqual([44, 154, 1540, 748])
  })

  it('pairs each letter with its opposite: places add up to 27', () => {
    expect('G'.charCodeAt(0) - 64 + ('T'.charCodeAt(0) - 64)).toBe(27)
    expect(['E', 'J', 'O', 'T', 'Y'].map((c) => c.charCodeAt(0) - 64)).toEqual([5, 10, 15, 20, 25])
  })
})
