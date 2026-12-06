/**
 * Where a student is in a Practice tab (MAT book, past exams, model papers; SAT book and past exams), so coming back
 * to the chapter picks up at the next question instead of question 1. Kept per chapter and tab on this device.
 * Generated rounds (Warm-up, More practice) and Mistakes change every time, so they don't keep a place.
 */
export interface Place {
  /** The question to ask next. */
  id: string
  /** Its position, used if the id is no longer in the list (the questions changed in an update). */
  index: number
  right: number
  done: number
}

const key = (where: string) => `nmms-place:${where}`

export function getPlace(where: string): Place | null {
  try {
    const raw = localStorage.getItem(key(where))
    if (!raw) return null
    const p = JSON.parse(raw) as Place
    return typeof p.id === 'string' && Number.isInteger(p.index) ? p : null
  } catch {
    return null
  }
}

export function savePlace(where: string, place: Place) {
  try {
    localStorage.setItem(key(where), JSON.stringify(place))
  } catch {
    // Storage blocked (private mode): practice just starts at question 1 next time.
  }
}

export function clearPlace(where: string) {
  try {
    localStorage.removeItem(key(where))
  } catch {
    // Nothing saved.
  }
}

/** The saved place in a list of question ids: the question's index, or null to start at the beginning. */
export function resumeIndex(place: Place | null, ids: string[]): number {
  if (!place) return 0
  const at = ids.indexOf(place.id)
  if (at >= 0) return at
  return place.index > 0 && place.index < ids.length ? place.index : 0
}

/** Every saved place whose name starts with `prefix` ("mat:number-series:", or "" for all), as raw storage values. */
export function placesWith(prefix: string): Record<string, string> {
  const out: Record<string, string> = {}
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k?.startsWith(key(prefix))) out[k] = localStorage.getItem(k) ?? ''
    }
  } catch {
    // Storage blocked: nothing saved.
  }
  return out
}

/** Removes the places `placesWith` found, or puts them back (Undo) with `restore`. */
export function setPlaces(found: Record<string, string>, restore: boolean) {
  try {
    for (const [k, v] of Object.entries(found)) {
      if (restore) localStorage.setItem(k, v)
      else localStorage.removeItem(k)
    }
  } catch {
    // Storage blocked.
  }
}
