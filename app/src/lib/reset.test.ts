import { beforeEach, describe, expect, it, vi } from 'vitest'

// Storage stand-ins: idb-keyval as a Map, localStorage as a plain object.
const db = vi.hoisted(() => new Map<string, unknown>())
vi.mock('idb-keyval', () => ({
  get: async (k: string) => db.get(k),
  set: async (k: string, v: unknown) => void db.set(k, v),
  del: async (k: string) => void db.delete(k),
  keys: async () => [...db.keys()],
}))
const ls = new Map<string, string>()
vi.stubGlobal('localStorage', {
  get length() {
    return ls.size
  },
  key: (i: number) => [...ls.keys()][i] ?? null,
  getItem: (k: string) => ls.get(k) ?? null,
  setItem: (k: string, v: string) => void ls.set(k, v),
  removeItem: (k: string) => void ls.delete(k),
})

const { recordSatAnswer, recordTest, getProgress, satKey, setProgress } = await import('./progress')
const { countSaved, resetGroups, resetTopic } = await import('./reset')
const { savePlace, getPlace } = await import('./practicePlace')
const { getLastTopic, setLastTopic } = await import('./lastTopic')
const { mockSnapshot, saveResult } = await import('./mock')

const place = { id: 'q1', index: 1, right: 1, done: 1 }
const flush = () => new Promise((r) => setTimeout(r, 0))

describe('reset progress', () => {
  beforeEach(async () => {
    for (const id of ['number-series', 'calendar', satKey('s1')]) setProgress(id, null)
    db.clear()
    ls.clear()
    recordTest('number-series', { at: 1, score: 5, total: 10, seconds: 60 })
    recordTest('calendar', { at: 1, score: 7, total: 10, seconds: 60 })
    recordSatAnswer('s1', 'a', true)
    savePlace('mat:number-series:book', place)
    savePlace('mat:calendar:book', place)
    savePlace('sat:s1:exam', place)
    setLastTopic('calendar')
    await flush()
  })

  it('clears one chapter and its places, leaving the others, and Undo puts it back', async () => {
    const undo = await resetTopic('number-series', false)
    await flush()
    expect(await getProgress('number-series')).toBeNull()
    expect(db.has('progress:number-series')).toBe(false)
    expect(getPlace('mat:number-series:book')).toBeNull()
    expect((await getProgress('calendar'))?.tests).toHaveLength(1)
    expect(getPlace('mat:calendar:book')).toEqual(place)
    undo()
    await flush()
    expect((await getProgress('number-series'))?.tests[0].score).toBe(5)
    expect(getPlace('mat:number-series:book')).toEqual(place)
  })

  it('clears a SAT topic without touching MAT', async () => {
    await resetTopic('s1', true)
    expect(await getProgress(satKey('s1'))).toBeNull()
    expect(getPlace('sat:s1:exam')).toBeNull()
    expect(await getProgress('calendar')).not.toBeNull()
  })

  it('counts and clears the chosen groups only, with Undo', async () => {
    saveResult({ score: 1, total: 2 } as never)
    await flush()
    expect(await countSaved()).toEqual({ mat: 2, sat: 1, mock: 1, places: 4 })
    const undo = await resetGroups(['mat', 'places'])
    await flush()
    expect(await countSaved()).toEqual({ mat: 0, sat: 1, mock: 1, places: 0 })
    expect(getLastTopic()).toBeNull()
    undo()
    await flush()
    expect(await countSaved()).toEqual({ mat: 2, sat: 1, mock: 1, places: 4 })
    expect(getLastTopic()).toBe('calendar')
    await resetGroups(['sat', 'mock'])
    await flush()
    expect((await mockSnapshot()).history).toHaveLength(0)
    expect(await countSaved()).toEqual({ mat: 2, sat: 0, mock: 0, places: 4 })
  })
})
