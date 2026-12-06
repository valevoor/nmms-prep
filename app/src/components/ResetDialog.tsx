import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

/**
 * A modal confirm box for resetting progress, used by ResetTopic and the settings menu's ResetAll.
 * `open` shows it; Esc, a tap outside or Cancel close it through `onClose`.
 */
export function ResetDialog({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={dialog} className="reset-dialog" aria-label={title} onClose={onClose} onClick={(e) => e.target === dialog.current && onClose()}>
      <h2>{title}</h2>
      {children}
    </dialog>
  )
}
