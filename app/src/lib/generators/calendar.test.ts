import { describe, expect, it } from 'vitest'
import { generateCalendar } from './calendar'
import { mulberry32 } from './numberSeries'

// Independent solver: uses the JavaScript Date calendar, not the generator's arithmetic.
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const parse = (s: string) => {
  const [d, mon, y] = s.split(' ')
  return Date.UTC(Number(y), MONTHS.indexOf(mon), Number(d))
}
const DAY_MS = 86400000

function solve(p: string): string {
  let m = p.match(/^Today is (\w+)\. What day of the week will it be (\d+) days from today\?/)
  if (m) return DAYS[(DAYS.indexOf(m[1]) + Number(m[2])) % 7]
  m = p.match(/^Today is (\w+)\. What day of the week was it (\d+) days ago\?/)
  if (m) return DAYS[(((DAYS.indexOf(m[1]) - Number(m[2])) % 7) + 7) % 7]
  m = p.match(/^If day (\d+) of a month is a (\w+), what day of the week is day (\d+)/)
  if (m) return DAYS[(DAYS.indexOf(m[2]) + Number(m[3]) - Number(m[1])) % 7]
  m = p.match(/^(\d+ \w+ \d+) was a (\w+)\. What day of the week was (\d+ \w+ \d+)\?/)
  if (m) {
    // The stated weekday must be the real one, and the answer comes from the real calendar.
    expect(DAYS[new Date(parse(m[1])).getUTCDay()]).toBe(m[2])
    return DAYS[new Date(parse(m[3])).getUTCDay()]
  }
  m = p.match(/^How many days are there from (\d+ \w+ \d+) to (\d+ \w+ \d+), counting both days\?/)
  if (m) return String((parse(m[2]) - parse(m[1])) / DAY_MS + 1)
  m = p.match(/^How many days are there in (\d+) weeks and (\d+) days\?/)
  if (m) return String(7 * Number(m[1]) + Number(m[2]))
  throw new Error(`Unrecognised: ${p}`)
}

describe('generateCalendar', () => {
  it('exactly one option is right, checked against the real calendar', () => {
    const rng = mulberry32(34)
    const kinds = new Set<string>()
    for (let n = 0; n < 3000; n++) {
      const q = generateCalendar(rng)
      kinds.add(q.pattern)
      const want = solve(q.prompt!)
      const fits = Object.entries(q.options).filter(([, v]) => v === want)
      expect(fits.map(([k]) => k), JSON.stringify(q)).toEqual([q.answer])
    }
    expect(kinds.size).toBe(5)
  })
})

// The Learn tip "The day of any date": (Y − 1) + (Y − 1) ÷ 4 + day of the year, counted on from the
// weekday of 31 December of the century year (Sunday for 2001–2100, Monday for 1901–2000, Wednesday for
// 1801–1900, Friday for 1701–1800, as on the Formulas & facts calendar card). Checked on every date from 1701 to 2100.
describe('Learn tip: the day of any date', () => {
  const START = { 1700: 5, 1800: 3, 1900: 1, 2000: 0 } as Record<number, number> // Friday, Wednesday, Monday, Sunday
  const leap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0
  const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

  it('gives the real weekday for every date from 1701 to 2100', () => {
    for (let y = 1701; y <= 2100; y++) {
      const century = Math.floor((y - 1) / 100) * 100
      const Y = y - century
      for (let m = 0; m < 12; m++) {
        const days = m === 1 && leap(y) ? 29 : MONTH_DAYS[m]
        const before = MONTH_DAYS.slice(0, m).reduce((a, b) => a + b, 0) + (m > 1 && leap(y) ? 1 : 0)
        for (let d = 1; d <= days; d++) {
          const sum = Y - 1 + Math.floor((Y - 1) / 4) + before + d
          expect((START[century] + (sum % 7)) % 7, `${d}/${m + 1}/${y}`).toBe(new Date(Date.UTC(y, m, d)).getUTCDay())
        }
      }
    }
  })

  it('works the example in the tip: 1 January 2010', () => {
    expect(10 - 1).toBe(9)
    expect(Math.floor(9 / 4)).toBe(2)
    expect((9 + 2 + 1) % 7).toBe(5) // Sunday + 5 = Friday
    expect(new Date(Date.UTC(2010, 0, 1)).getUTCDay()).toBe(5) // Friday
  })
})
