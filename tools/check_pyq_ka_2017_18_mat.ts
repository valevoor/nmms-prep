/**
 * Checks every answer in the Karnataka MAT 2017-18 paper (data/pyq/ka-2017-18-mat.json) against an
 * independent rule. The paper has no answer key, so each rule here was worked out by us; for word and
 * number questions it is applied to all four options and exactly one must fit. Picture questions were
 * solved by eye from the rendered pages; this checks the marked answer and the cropped pictures.
 * Run from app/:  npx tsx ../tools/check_pyq_ka_2017_18_mat.ts
 */
import paper from '../app/src/data/pyq/ka-2017-18-mat.json' with { type: 'json' }
import { analogy, codeOf, fill, holds, isPrime, letter, odd, place, range, runPaper, series, solveTable, wrong } from './pyq_check_lib.ts'
import type { Fits, Key, Q } from './pyq_check_lib.ts'

const questions = paper.questions as Q[]

const nums = (o: string) => o.match(/\d+/g)!.map(Number)
const square = (n: number) => Math.round(Math.sqrt(n)) ** 2 === n
const digitSum = (n: number) => [...String(n)].reduce((s, d) => s + Number(d), 0)
/** Steps between neighbouring letters of a group, by place in the alphabet. */
const steps = (o: string) => {
  const p = [...o.replace(/ /g, '')].map(place)
  return p.slice(1).map((x, i) => x - p[i]).join()
}

/** Signs filled in place of each * in turn; the statement must hold. */
const signs: Fits = (q, v) => {
  const s = v.split(',').map((x) => x.trim())
  let k = 0
  return holds(q.terms[0].replace(/\*/g, () => ` ${s[k++]} `))
}
/** Interchanges the two numbers or signs named in the option; the statement must then hold. */
const swap: Fits = (q, v) => {
  const [a, b] = v.split(' and ')
  const toks = q.terms[0].split(' ').map((t) => (t === a ? b : t === b ? a : t))
  return holds(toks.join(' '))
}

// Q22-26: each diagram's relation. The pictures are venn-a … venn-f (one cropped figure per diagram):
// A two apart inside a third, B two overlapping inside a third, C a chain (middle one cuts both),
// D one inside the next, E one inside another and a third apart, F all three overlapping.
const DIAGRAM: Record<number, string> = {
  22: 'A', // rat and bat are both mammals; nothing is both
  23: 'E', // parrot inside birds; shark apart
  24: 'D', // Colombo in Sri Lanka in Asia
  25: 'C', // some doctors and some nurses are mothers; a doctor is not a nurse
  26: 'F', // any two, or all three, can go together
}
const diagram: Fits = (q, v) => q.figures!.options![v].endsWith(`venn-${DIAGRAM[q.paperNo].toLowerCase()}.png`)

// Q39-43: each number and the shapes it is inside (E English circle, P Psychology rectangle, S Sociology ellipse).
const PARTS: [number, string][] = [[1, 'S'], [2, 'PS'], [3, 'S'], [4, 'P'], [5, 'EPS'], [6, 'EP'], [7, 'E']]
const inside = (want: string) => PARTS.filter(([, s]) => s === want).map(([n]) => String(n))

// Q47: taller > shorter.
const TALLER = [['Chitra', 'Kaveri'], ['Sneha', 'Namana'], ['Namana', 'Chitra'], ['Sneha', 'Megha']]
// Q48: left of, in the line.
const LEFT = [['P', 'Q'], ['Q', 'R'], ['N', 'O'], ['O', 'P'], ['R', 'S'], ['S', 'T']]
const LINE = (() => {
  const all = [...new Set(LEFT.flat())]
  const start = all.filter((x) => !LEFT.some(([, b]) => b === x))
  const line = [start[0]]
  while (line.length < all.length) line.push(LEFT.find(([a]) => a === line[line.length - 1])![1])
  return start.length === 1 ? line : []
})()

/** Q53-56: a word written letter by letter. */
const code = (w: string, f: (p: number) => string) => [...w].map((c) => f(place(c))).join('')

const RULES: Record<number, Fits> = {
  1: series(range(0, 6).map((i) => 13 + 14 * i + i * (i - 1))),
  2: series(range(0, 6).map((i) => 7 + 4 * (2 ** i - 1))),
  3: series([9, 13, 22, 38, 63, 99]), // + 2², 3², 4², 5², 6²
  4: series(range(0, 6).reduce((s, i) => [...s, i ? s[i - 1] + (i + 1) ** 3 : 4], [] as number[])),
  5: series(range(0, 6).reduce((s, i) => [...s, i ? 2 * s[i - 1] - i : 4], [] as number[])),
  6: series([...'pppqqqpppqqqppp']),
  7: series([...'lmnnmllmnnmllmn']),
  8: series([...'abacadabacad']),
  9: series(range(0, 7).map((i) => letter(3 + i) + letter(24 - i))),
  10: series(range(0, 4).flatMap((i) => [letter(5 + i), letter(5 + i), letter(6 + i), letter(7 + i)].map((c) => c.toLowerCase()))),
  11: wrong(range(0, 6).map((i) => 7 + 7 * i + i * (i - 1))),
  12: wrong(range(0, 8).map((i) => (i % 2 ? 7 + 3 * ((i - 1) / 2) : 9 + 4 * (i / 2)))),
  13: wrong(range(0, 6).reduce((s, i) => [...s, i ? s[i - 1] * (6 - i) : 4], [] as number[])),
  14: (q, v) => q.terms.filter((t) => !isPrime(Number(t))).join() === v,
  15: wrong(range(0, 6).reduce((s, i) => [...s, i ? 2 * s[i - 1] - 2 : 7], [] as number[])),
  16: odd((o) => {
    const [n, x] = nums(o)
    return n * (n + 1) === x
  }),
  17: odd((o) => square(digitSum(Number(o)))),
  18: odd((o) => {
    const [a, b] = nums(o)
    return Math.round(Math.sqrt(a)) ** 3 === b && square(a)
  }),
  19: odd((o) => steps(o) === '2,-1,2'),
  20: odd((o) => {
    const p = [...o.replace(/ /g, '')].map(place)
    return p[2] - p[0] === 1 && p[3] - p[1] === 1 && p[1] - p[0] === 13
  }),
  21: odd((o) => steps(o) === '2,4'),
  22: diagram,
  23: diagram,
  24: diagram,
  25: diagram,
  26: diagram,
  27: analogy((x) => {
    const n = Math.round(Math.sqrt(x))
    return n * (n + 1) === x ? (n + 1) * (n + 2) : NaN
  }),
  28: analogy((x) => x + 4),
  29: analogy((x) => (square(x) ? (Math.sqrt(x) + 1) ** 3 : NaN)),
  30: (q, v) => fill(q.terms, v).every((t, i) => t === [2, 4, 5].map((p) => letter(p + 4 * i)).join('')),
  31: (q, v) => fill(q.terms, v).every((t, i) => t === letter(7 + 3 * i) + letter(8 + 3 * i) + (9 + 3 * i)),
  32: (q, v) => {
    const move = (g: string) => [...g].map((c, i) => letter(place(c) + 2 * (i + 1))).join('')
    const [a, b, c, d] = fill(q.terms, v)
    return move(a) === b && move(c) === d
  },
  33: signs,
  34: signs,
  35: signs,
  36: swap,
  37: swap,
  38: swap,
  39: (_, v) => inside('EPS').join() === v,
  40: (_, v) => inside('P').join() === v,
  41: (_, v) => inside('EP').join() === v,
  42: (_, v) => inside('PS').join() === v,
  43: (_, v) => PARTS.find(([n]) => n === 7)![1] === 'E' && v === 'Only English students',
  44: (_, v) => {
    // facing North: left is West; right turns go North, then East
    const [x, y] = [-8 + 8, 4]
    return nums(v)[0] === Math.hypot(x, y)
  },
  45: (_, v) => nums(v)[0] === 2 * (12 + 3 + 7),
  46: (_, v) => Number(v) === range(1, 100).reduce((s, n) => s + [...String(n)].filter((d) => d === '3').length, 0),
  47: (_, v) => TALLER.every(([, b]) => b !== v) && TALLER.some(([a]) => a === v),
  48: (_, v) => LINE.length === 7 && LINE[3] === v,
  53: (_, v) => code('HORSE', (p) => letter(p + 13)) === 'UBEFR' && code('DONKEY', (p) => letter(p + 13)) === v,
  54: (_, v) => code('GLUCOSE', (p) => letter(27 - p)) === 'TOFXLHV' && code('HORLICKS', (p) => letter(27 - p)) === v,
  55: (_, v) => {
    const f = (p: number) => letter(27 - p).toLowerCase()
    return code('CHILD', f) === 'xsrow' && code('BEAK', f) === v
  },
  56: (_, v) => {
    const f = (w: string) => [...w].map((c) => 27 - place(c)).join(', ')
    return f('DHARWAD') === '23, 19, 26, 9, 4, 26, 23' && f('KALBURGI') === v
  },
  // Q57-61: the numbers in each figure, the last with the answer.
  57: (_, v) => [[6, 3, 18, 9], [5, 6, 30, 11], [8, 4, Number(v), 12]].every(([a, b, l, r]) => a * b === l && a + b === r),
  58: (_, v) => [[11, 8, 7, 6, 46], [9, 7, 8, 4, 31], [14, 12, 13, 11, Number(v)]].every(([t, b, l, r, m]) => t * b - l * r === m),
  59: (_, v) => [[13, 14, 54], [9, 5, 28], [11, 13, Number(v)]].every(([a, b, c]) => 2 * (a + b) === c),
  60: (_, v) => [[3, 2, 6, 1, 144], [6, 5, 2, 3, 256], [4, 3, 5, 2, Number(v)]].every(([a, b, c, d, m]) => (a + b + c + d) ** 2 === m),
  61: (_, v) => [[9, 8, 10, 3], [23, 21, 20, 4], [81, 75, 60, Number(v)]].every(([a, b, c, m]) => m ** 3 === a + b + c),
  62: (q, v) => codeOf('FIRE')(q, v.replace(/ /g, '')),
  63: (q, v) => codeOf('GOAT')(q, v.replace(/ /g, '')),
  64: (q, v) => codeOf('REVISE')(q, v.replace(/ /g, '')),
  65: (q, v) => solveTable(q.table!).some((a) => [...v].map((c) => a[c]).join('') === '?&€+?'),
}

/** Picture questions (and the doubtful one), solved by eye from the rendered pages. */
const BY_EYE: Record<number, Key> = {
  49: 'D', 50: 'C', 51: 'A', 52: 'A', 66: 'A', 67: 'D', 68: 'C', 69: 'A', 70: 'C', 71: 'C', 72: 'B', 73: 'D', 74: 'C', 75: 'A', 76: 'B',
  77: 'A', 78: 'D', 79: 'C', 80: 'A', 81: 'B', 82: 'D', 83: 'C', 84: 'A', 85: 'B', 86: 'D', 87: 'B', 88: 'D', 89: 'B', 90: 'C',
}
/** Questions hidden from students, and why their answer isn't certain (see each one's note). */
const UNSURE = new Set([71])

process.exit(runPaper('Karnataka MAT 2017-18', questions, RULES, BY_EYE, UNSURE) ? 1 : 0)
