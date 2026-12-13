import { beforeEach, describe, expect, it, vi } from 'vitest'

const ls = new Map<string, string>()
const storage = {
  getItem: (k: string) => ls.get(k) ?? null,
  setItem: (k: string, v: string) => void ls.set(k, v),
  removeItem: (k: string) => void ls.delete(k),
}
vi.stubGlobal('localStorage', storage)

const { TOUR_STEPS, endTour, getTourStep, nextTourStep, startTour, startTourIfNew, tourDone } = await import('./tour')

describe('first-use tour', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', storage)
    endTour()
    ls.clear()
  })

  it('opens on a new device and walks through every step to the end', () => {
    expect(tourDone()).toBe(false)
    startTourIfNew()
    const seen: (number | null)[] = []
    for (let i = 0; i < TOUR_STEPS; i++) {
      seen.push(getTourStep())
      nextTourStep()
    }
    expect(seen).toEqual([0, 1, 2, 3])
    expect(getTourStep()).toBe(null)
    expect(tourDone()).toBe(true)
  })

  it('skips the language sheet when a language is already saved (the landing page asks for it)', () => {
    ls.set('nmms-lang', 'kn')
    startTourIfNew()
    expect(getTourStep()).toBe(1)
  })

  it('Skip closes it for good', () => {
    startTourIfNew()
    nextTourStep()
    endTour()
    expect(getTourStep()).toBe(null)
    startTourIfNew()
    expect(getTourStep()).toBe(null)
  })

  it('Show the tour again opens it at the language step after it was seen', () => {
    endTour()
    ls.set('nmms-lang', 'en')
    startTour()
    expect(getTourStep()).toBe(0)
  })

  it("doesn't reopen at the start while it is already open", () => {
    startTourIfNew()
    nextTourStep()
    startTourIfNew()
    expect(getTourStep()).toBe(1)
  })

  it("doesn't show when storage is blocked, as nothing could remember it was seen", () => {
    const blocked = () => {
      throw new Error('blocked')
    }
    vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked, removeItem: blocked })
    expect(tourDone()).toBe(true)
    startTourIfNew()
    expect(getTourStep()).toBe(null)
    expect(() => endTour()).not.toThrow()
  })
})
