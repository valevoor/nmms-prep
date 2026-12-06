/**
 * Resetting progress on this device: one MAT chapter or SAT topic (the link at the foot of its page), or
 * whole groups from the settings menu. Each reset returns an undo, offered in a toast for a few seconds.
 * Language, theme and the other settings are never touched.
 */
import { setLastTopic, getLastTopic } from './lastTopic'
import { mockSnapshot, restoreMock } from './mock'
import { placesWith, setPlaces } from './practicePlace'
import { getProgress, satKey, savedTopics, setProgress } from './progress'
import type { TopicProgress } from './progress'

export type Undo = () => void

/** Where a topic's Practice places are kept (see Practice and SatPractice). */
const placePrefix = (topic: string, sat: boolean) => (sat ? `sat:${topic}:` : `mat:${topic}:`)

/** Clears one MAT chapter (`sat` false) or SAT topic: its progress and where its Practice tabs left off. */
export async function resetTopic(topic: string, sat: boolean): Promise<Undo> {
  const id = sat ? satKey(topic) : topic
  const before = await getProgress(id)
  const places = placesWith(placePrefix(topic, sat))
  setProgress(id, null)
  setPlaces(places, false)
  return () => {
    setProgress(id, before)
    setPlaces(places, true)
  }
}

export type Group = 'mat' | 'sat' | 'mock' | 'places'
export const GROUPS: Group[] = ['mat', 'sat', 'mock', 'places']

/** How much each group holds: chapters or topics started, mock exams saved, places kept. */
export async function countSaved(): Promise<Record<Group, number>> {
  const ids = await savedTopics()
  const sat = ids.filter((id) => id.startsWith(satKey(''))).length
  const mock = await mockSnapshot()
  return {
    mat: ids.length - sat,
    sat,
    mock: mock.history.length + (mock.current && !mock.current.finished ? 1 : 0),
    places: Object.keys(placesWith('')).length + (getLastTopic() ? 1 : 0),
  }
}

/** Clears the chosen groups. */
export async function resetGroups(groups: Group[]): Promise<Undo> {
  const undo: Undo[] = []
  const has = (g: Group) => groups.includes(g)
  if (has('mat') || has('sat')) {
    const ids = (await savedTopics()).filter((id) => (id.startsWith(satKey('')) ? has('sat') : has('mat')))
    const before = new Map<string, TopicProgress | null>()
    for (const id of ids) before.set(id, await getProgress(id))
    for (const id of ids) setProgress(id, null)
    undo.push(() => before.forEach((p, id) => setProgress(id, p)))
  }
  if (has('mock')) {
    const before = await mockSnapshot()
    restoreMock({ current: null, history: [] })
    undo.push(() => restoreMock(before))
  }
  if (has('places')) {
    const places = placesWith('')
    const last = getLastTopic()
    setPlaces(places, false)
    setLastTopic(null)
    undo.push(() => {
      setPlaces(places, true)
      setLastTopic(last)
    })
  }
  return () => undo.forEach((u) => u())
}
