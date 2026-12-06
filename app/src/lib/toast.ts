import { useSyncExternalStore } from 'react'

/** The one message shown at the foot of the screen (components/Toast.tsx), with an optional Undo. */
export interface ToastMessage {
  text: string
  undo?: () => void
}

let current: ToastMessage | null = null
let timer: ReturnType<typeof setTimeout> | undefined
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((l) => l())
}

/** Shows a message for `ms` (10 seconds by default: time to find and tap Undo). */
export function showToast(m: ToastMessage, ms = 10_000) {
  clearTimeout(timer)
  current = m
  emit()
  timer = setTimeout(hideToast, ms)
}

export function hideToast() {
  clearTimeout(timer)
  current = null
  emit()
}

export function useToast(): ToastMessage | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => current,
  )
}
