/** Numbers shown in the Number Series tip visuals (checked in examples.test.ts). */

/** Tip 1: equal differences. */
export const HOP = { terms: [3, 7, 11, 15], op: '+4', answer: 19 }

/** Tip 2: squares, and doubling. */
export const SQUARES = [1, 4, 9, 16]
export const DOUBLING = { values: [2, 4, 8, 16], op: '×2' }

/** Tip 3: a shrinking series, then the same series read from the right. */
export const SHRINK = { values: [120, 24, 6, 2], ops: ['÷5', '÷4', '÷3'], flippedOps: ['×3', '×4', '×5'] }

/** Tip 4: two series mixed together. Odd places use oddOp, even places use evenOp. */
export const ZIGZAG = { values: [2, 10, 4, 20, 6, 30], oddOp: '+2', evenOp: '+10' }

/** Tip 6: "wrong" fits the first gaps (+1, +2, +3) but breaks on the next one; "right" (×2) fits every gap. */
export const CHECK = { values: [1, 2, 4, 8, 16, 32], blank: 3, wrong: 7, wrongOps: ['+1', '+2', '+3'], op: '×2' }

/** Arithmetical Operations tip: 12 + 12 − 12 ÷ 12 − 12. The ÷ at `first` is worked out before the + and −. */
export const BODMAS = { nums: [12, 12, 12, 12, 12], ops: ['+', '−', '÷', '−'], first: 2, answer: 11 }

/**
 * Dice tip 1: the three views of the book's Ch 11 Q2, each [top, front, right] as in tools/check_dice.ts.
 * `of` is the face asked about; `opposite` is the book's answer.
 */
export const DICE_SEEN = {
  views: [
    ['3', '5', '6'],
    ['5', '2', '4'],
    ['1', '2', '3'],
  ],
  of: '5',
  opposite: '1',
}

/** Dice tip 2: the two views of the book's Ch 11 Q1, and the faces round `of` clockwise. */
export const DICE_ROUND = {
  views: [
    ['3', '1', '6'],
    ['3', '2', '5'],
  ],
  of: '3',
  ring: ['6', '1', '5', '2'],
}

/** Dice tip 3: two views that share two faces; the third face of each is opposite the other's. */
export const DICE_TWO = {
  views: [
    ['1', '2', '3'],
    ['1', '4', '2'],
  ],
  shared: ['1', '2'],
  third: ['3', '4'],
}

/** Dice tip 4: the two views of the book's Ch 11 Q3, with `fixed` on the right in both. */
export const DICE_SAME = {
  views: [
    ['B', 'F', 'C'],
    ['A', 'E', 'C'],
  ],
  fixed: 'C',
}

/** Dice tip 6: a standard dice, and a drawn dice showing two faces that add up to 7. */
export const DICE_SEVEN = { view: ['1', '2', '3'], notStandard: ['4', '1', '6'] }

/** Dice tip 7: the open dice of tip 5 ([row, column, label]), its opposite pairs, and two options. */
export const DICE_OPTIONS = {
  net: [
    [0, 1, '2'],
    [1, 0, '3'],
    [1, 1, '1'],
    [1, 2, '4'],
    [2, 1, '5'],
    [3, 1, '6'],
  ] as [number, number, string][],
  pairs: [
    ['2', '5'],
    ['1', '6'],
    ['3', '4'],
  ],
  bad: ['2', '3', '5'],
  good: ['1', '3', '5'],
}
