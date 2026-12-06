import { useState } from 'react'
import { useT } from '../lib/i18n'
import { resetTopic } from '../lib/reset'
import { showToast } from '../lib/toast'
import { ResetDialog } from './ResetDialog'

/**
 * "↺ Reset this chapter's progress" at the foot of a MAT chapter (or SAT topic, `sat`) page, shown once
 * something is saved. It asks first, then clears the chapter and offers Undo. The Practice tabs' "Start
 * again" only restarts a round; this is the way to clear what the chapter has counted.
 */
export function ResetTopic({ topic, name, sat = false }: { topic: string; name: string; sat?: boolean }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className="reset-link" onClick={() => setOpen(true)}>
        <span aria-hidden>↺</span> {sat ? t.reset.topicLink : t.reset.chapterLink}
      </button>
      <ResetDialog open={open} onClose={() => setOpen(false)} title={t.reset.title(name)}>
        <p className="muted">{sat ? t.reset.clearsTopic : t.reset.clearsChapter}</p>
        <ul>
          {(sat ? t.reset.satItems : t.reset.matItems).map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
        <p className="muted">{sat ? t.reset.keepsTopic : t.reset.keepsChapter}</p>
        <div className="reset-actions">
          <button type="button" className="btn" onClick={() => setOpen(false)} autoFocus>
            {t.reset.cancel}
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={async () => {
              setOpen(false)
              const undo = await resetTopic(topic, sat)
              showToast({ text: t.reset.done, undo })
            }}
          >
            {sat ? t.reset.confirmTopic : t.reset.confirmChapter}
          </button>
        </div>
      </ResetDialog>
    </>
  )
}
