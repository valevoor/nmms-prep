import { useSyncExternalStore } from 'react'
import { LOCALE_KEY } from './i18n/locale'

/**
 * The first-use tour on Home (components/Tour.tsx): step 0 is the language sheet, then one step per control
 * it points at. It runs once per device; the settings menu's "Show the tour again" starts it over. A device that
 * already saved a language (on the landing page's language buttons, or in Settings) skips the language sheet.
 */
const KEY = 'nmms-tour-done'
export const TOUR_STEPS = 4

let step: number | null = null
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((l) => l())
}

export function tourDone(): boolean {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    // Storage blocked: nothing could remember the tour was seen, so don't show it on every visit.
    return true
  }
}

/** Whether a language was chosen on this device, rather than English by default. */
function languageSaved(): boolean {
  try {
    return localStorage.getItem(LOCALE_KEY) !== null
  } catch {
    return false
  }
}

/** Opens the tour at the language sheet, or at a later step. */
export function startTour(from = 0) {
  step = from
  emit()
}

/** Starts the tour on a device that hasn't seen it, unless it is already open. */
export function startTourIfNew() {
  if (step === null && !tourDone()) startTour(languageSaved() ? 1 : 0)
}

/** The next step, or the end after the last one. */
export function nextTourStep() {
  if (step === null) return
  if (step + 1 >= TOUR_STEPS) endTour()
  else {
    step += 1
    emit()
  }
}

/** Closes the tour (Skip, Done or Escape) and remembers it was seen. */
export function endTour() {
  step = null
  try {
    localStorage.setItem(KEY, '1')
  } catch {
    // Not saved; tourDone() already says yes when storage is blocked.
  }
  emit()
}

/** The open step, or null when the tour is closed. */
export const getTourStep = () => step

export function useTourStep(): number | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    getTourStep,
  )
}
