import { useT } from '../lib/i18n'
import { hideToast, useToast } from '../lib/toast'

/** The message at the foot of the screen after a reset, with Undo (lib/toast.ts). Mounted once per page, in Page. */
export function Toast() {
  const t = useT()
  const m = useToast()
  return (
    <div className="toast-slot" role="status" aria-live="polite">
      {m && (
        <div className="toast">
          <span>{m.text}</span>
          {m.undo && (
            <button
              type="button"
              className="toast-undo"
              onClick={() => {
                m.undo?.()
                hideToast()
              }}
            >
              {t.reset.undo}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
