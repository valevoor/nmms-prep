/**
 * Checks every answer in the Karnataka MAT 2018-19 paper (data/pyq/ka-2018-19-mat.json) against an
 * independent rule. The paper has no answer key, so each rule here was worked out by us; for word and
 * number questions it is applied to all four options and exactly one must fit. Picture questions were
 * solved by eye from the rendered pages; this checks the marked answer and the cropped pictures.
 * Run from app/:  npx tsx ../tools/check_pyq_ka_2018_19_mat.ts
 */
import paper from '../app/src/data/pyq/ka-2018-19-mat.json' with { type: 'json' }
import { analogy, DAYS, fill, holds, isPrime, letter, matrix, odd, oppositeOf, place, range, runPaper, series, wrong } from './pyq_check_lib.ts'
import type { Fits, Key, Q } from './pyq_check_lib.ts'

const questions = paper.questions as Q[]

const nums = (o: string) => o.match(/\d+/g)!.map(Number)
const cubeRoot = (n: number) => Math.round(Math.cbrt(n))
/** Steps between neighbouring letters of a group, by place in the alphabet, going round from Z to A. */
const steps = (o: string) => {
  const p = [...o.replace(/ /g, '')].map(place)
  return p.slice(1).map((x, i) => (((x - p[i]) % 26) + 26) % 26).join()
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

// Q21-25: each diagram's relation. The pictures are venn-a … venn-f (one cropped figure per diagram):
// A all three overlapping, B one inside another and a third apart, C a chain, D one inside the next,
// E two overlapping with a third inside the overlap, F two apart inside a third.
const DIAGRAM: Record<number, string> = {
  21: 'E', // tigers are wild and eat meat; some wild animals don't eat meat, some meat-eaters aren't wild
  22: 'F', // vegetables and eggs are both food; an egg is not a vegetable
  23: 'B', // mothers are ladies; gentlemen apart
  24: 'A', // any two, or all three, can go together
  25: 'D', // Karnataka in India in Asia
}
const diagram: Fits = (q, v) => q.figures!.options![v].endsWith(`venn-${DIAGRAM[q.paperNo].toLowerCase()}.png`)

// Q47-51: each number and the shapes it is inside (T Teachers circle, G Graduates triangle, V Villagers rectangle).
const PARTS: [number, string][] = [[6, 'T'], [8, 'TG'], [12, 'G'], [7, 'TV'], [5, 'TGV'], [10, 'GV'], [11, 'V']]
const total = (...sets: string[]) => PARTS.filter(([, s]) => sets.every((x) => s.includes(x))).reduce((t, [n]) => t + n, 0)

// Q55: taller > shorter.
const TALLER = [['A', 'B'], ['D', 'A'], ['C', 'B'], ['A', 'C'], ['B', 'E']]
/** Q61, Q63: a word moved letter by letter, the steps repeating. */
const code = (w: string, st: number[]) => [...w].map((c, i) => letter(place(c) + st[i % st.length])).join('')

const RULES: Record<number, Fits> = {
  1: series([2, 25, 54, 85, 122, 163]), // + 23, 29, 31, 37, 41: primes in a row
  2: series(range(2, 6).map((n) => 3 * n * n)),
  3: series(range(2, 6).map((n) => n ** 3 + n)),
  4: series(range(0, 6).reduce((s, i) => [...s, i ? 2 * s[i - 1] - 1 : 5], [] as number[])),
  5: series(range(0, 9).map((i) => (i % 2 ? 4 + 3 * ((i - 1) / 2) : 3 + 2 * (i / 2)))),
  6: series([...'aaba'.repeat(3)]),
  7: series([...'abaabb'.repeat(2)]),
  8: series([...'xyzyzxzxyxyz']),
  9: series([...'pppqqqpppqqqppp']),
  10: series(range(0, 4).flatMap((i) => [letter(5 + i), letter(5 + i), letter(6 + i), letter(7 + i)].map((c) => c.toLowerCase()))),
  11: wrong(range(2, 40).filter(isPrime).filter((_, i) => i % 2 === 1).slice(0, 6)), // 3, 7, 13, 19, 29, 37
  12: wrong(range(0, 6).map((i) => 5 + i * (i + 1))),
  13: wrong(range(1, 6).map((n) => n * (n + 1))),
  14: wrong(range(0, 9).map((i) => (i % 2 ? 3 + ((i - 1) / 2) * ((i - 1) / 2 + 1) / 2 : 1 + (i / 2) * (i / 2 + 1) / 2))),
  15: wrong(range(1, 4).flatMap((n) => [n * n, n ** 3])),
  16: odd((o) => isPrime(Number(o) - 1)),
  // 17: 3 × a cube picks 190, but 81 is the only square: hidden, by eye.
  // 18: n³ + 2, n² − 2 picks 25, 5, but 14 is the only second number that is not prime: hidden, by eye.
  20: odd((o) => steps(o) === '4,5'),
  21: diagram,
  22: diagram,
  23: diagram,
  24: diagram,
  25: diagram,
  26: analogy((x) => x ** 5),
  27: analogy((x) => x + 16),
  28: analogy((x) => {
    const n = cubeRoot(x)
    return n ** 3 + n === x ? n ** 3 - n : NaN
  }),
  29: (q, v) => {
    const opp = (w: string) => [...w].map((c) => letter(27 - place(c))).join('')
    const [a, b, c, d] = fill(q.terms, v)
    return opp(a) === b && opp(c) === d
  },
  30: (q, v) => {
    const move = (g: string) => code(g, [5, -4, 3])
    const [a, b, c, d] = fill(q.terms, v)
    return move(a) === b && move(c) === d
  },
  31: (q, v) => {
    const move = (g: string) => code(g, [-4, -3, -2, -1])
    const [a, b, c, d] = fill(q.terms, v)
    return move(a) === b && move(c) === d
  },
  // Q32-35: the numbers in each figure, the last with the answer.
  32: (_, v) => [[5, 6, 3, 180], [4, 7, 2, 112], [2, 8, 5, Number(v)]].every(([a, b, c, m]) => 2 * a * b * c === m),
  33: (_, v) => [[5, 3, 3, 4, 15], [7, 4, 8, 1, Number(v)], [4, 5, 1, 3, 65]].every(([t, b, l, r, m]) => (t + b) ** 2 - (l + r) ** 2 === m),
  34: (_, v) => [[13, 7, 42, 19, 81], [17, 23, 9, 14, 63], [37, 15, 43, 8, Number(v)]].every(([a, b, c, d, m]) => a + b + c + d === m),
  35: (_, v) => [[36, 13, 9, 3, Number(v)], [13, 3, 29, 6, 9], [23, 17, 8, 5, 21]].every(([tl, tr, bl, br, m]) => tr * bl - tl * br === m),
  36: matrix((m) => m.every(([a, b, c]) => a === b && a ** 3 - a ** 2 === c)),
  37: matrix((m) => m.every(([a, b, c]) => a * a + b * b === c * c)),
  38: matrix((m) => [0, 1, 2].every((i) => m[i].reduce((s, x) => s + x) === 36 && m.reduce((s, r) => s + r[i], 0) === 36)),
  39: matrix(
    (m) => [0, 1, 2].every((j) => m[0][j] - m[1][j] === m[1][j] - m[2][j]),
    place,
  ),
  // 40: down each column the second step is −5, which gives E (not an option): hidden.
  41: (q, v) => {
    const fromZ = (c: string) => 27 - place(c)
    const t = q.table!
    return [0, 1, 2].every((j) => Number(t[0][j]) * Number(t[1][j]) === fromZ(t[2][j] === '?' ? v : t[2][j]))
  },
  42: signs,
  43: signs,
  44: signs,
  45: swap,
  46: swap,
  47: (_, v) => Number(v) === total('T', 'G'),
  48: (_, v) => Number(v) === total('G', 'V'),
  49: (_, v) => Number(v) === total('T', 'G', 'V'),
  50: (_, v) => Number(v) === total('G'),
  51: (_, v) => Number(v) === total('T'),
  52: (_, v) => {
    const son = range(1, 60).find((s) => s + 28 + 20 === 2 * (s + 20))!
    return nums(v)[0] === son + 28
  },
  53: (_, v) => {
    const lcm = range(1, 100).find((d) => [2, 3, 4].every((k) => d % k === 0))!
    return DAYS[(DAYS.indexOf('Wednesday') + lcm) % 7] === v
  },
  54: (_, v) => DAYS[(DAYS.indexOf('Sunday') + 45) % 7] === v,
  55: (_, v) => {
    // shortest first: count how many each one is taller than, directly or through others
    const taller = (a: string, b: string): boolean => TALLER.some(([x, y]) => x === a && (y === b || taller(y, b)))
    return [...v].every((c, i) => [...v].slice(0, i).every((d) => taller(c, d)))
  },
  56: (_, v) => {
    // Q and M are R's parents; Q is P's father, so P is R's brother or sister. R is M's only daughter,
    // so P is a son. S is R's son, so P is the brother of S's mother.
    const parents: Record<string, string[]> = { R: ['Q', 'M'], P: ['Q'], S: ['R'] }
    const female = new Set(['R', 'M'])
    const siblings = parents.P.some((x) => parents.R.includes(x))
    const pMale = siblings && female.has('R') // R is the only daughter
    const motherOfS = parents.S.find((x) => female.has(x))
    return motherOfS === 'R' && pMale && v === 'Maternal uncle'
  },
  61: (_, v) => code('MATH', [2, -1]) === 'OZVG' && code('TEST', [2, -1]) === v,
  62: (_, v) => {
    const f = (w: string) => [...w].reduce((p, c) => p * place(c), 1)
    return f('ABC') === 6 && f('EFG') === 210 && f('JIM') === Number(v)
  },
  63: (_, v) => code('ARSIKERE', [-1, 1]) === 'ZSRJJFQF' && code('TIPTUR', [-1, 1]) === v,
  64: (_, v) => {
    const f = (w: string) => [...w].reduce((s, c) => s + place(c), 0) ** 2
    return f('CAT') === 576 && f('DOG') === Number(v)
  },
  65: (_, v) => {
    const order = [4, 3, 2, 5, 6, 7, 1]
    const f = (w: string) => order.map((i) => w[i - 1]).join('')
    return f('GENERAL') === 'ENERALG' && f('ABILITY') === v
  },
  83: (_, v) => {
    // column 2, 4, 5, 6: 1st and 3rd, 2nd and 4th are opposite
    const col = [2, 4, 5, 6]
    return col[(col.indexOf(6) + 2) % 4] === Number(v)
  },
  85: (_, v) => oppositeOf([[6, 4, 5], [3, 5, 6], [2, 4, 1], [4, 1, 5]], 3) === Number(v),
}

/** Picture questions (and the doubtful ones), solved by eye from the rendered pages. */
const BY_EYE: Record<number, Key> = {
  17: 'C', 18: 'B', 19: 'B', 40: 'C', 57: 'C', 58: 'B', 59: 'D', 60: 'C', 66: 'B', 67: 'B', 68: 'D', 69: 'C', 70: 'C', 71: 'A', 72: 'C', 73: 'B',
  74: 'C', 75: 'C', 76: 'B', 77: 'B', 78: 'B', 79: 'C', 80: 'C', 81: 'B', 82: 'C', 84: 'B', 86: 'D', 87: 'B', 88: 'A', 89: 'C', 90: 'D',
}
/** Questions hidden from students, and why their answer isn't certain (see each one's note). */
const UNSURE = new Set([17, 18, 40, 68])

process.exit(runPaper('Karnataka MAT 2018-19', questions, RULES, BY_EYE, UNSURE) ? 1 : 0)
