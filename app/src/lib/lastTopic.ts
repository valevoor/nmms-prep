import { useSyncExternalStore } from 'react'

/** The last chapter opened on this device, for Home's "Continue" card. */
const KEY = 'nmms-last-topic'
const listeners = new Set<() => void>()

export function getLastTopic(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    // Storage blocked (private mode): no Continue card.
    return null
  }
}

/** Saves the chapter, or forgets it with null (a reset of progress). */
export function setLastTopic(id: string | null) {
  try {
    if (id) localStorage.setItem(KEY, id)
    else localStorage.removeItem(KEY)
  } catch {
    // Not saved; Home just won't show the Continue card.
  }
  listeners.forEach((l) => l())
}

export function useLastTopic(): string | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    getLastTopic,
  )
}
