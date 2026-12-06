import { useEffect, useState } from 'react'
import { useT } from '../lib/i18n'
import { countSaved, GROUPS, resetGroups } from '../lib/reset'
import type { Group } from '../lib/reset'
import { showToast } from '../lib/toast'
import { ResetDialog } from './ResetDialog'

/**
 * The settings menu's "Reset progress…": a box with a tick for each kind of saved progress (MAT chapters,
 * SAT topics, mock exams, where Practice left off), each with how much it holds. Groups with nothing saved
 * can't be ticked. Clears the ticked ones and offers Undo.
 */
export function ResetAll({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useT()
  const [counts, setCounts] = useState<Record<Group, number> | null>(null)
  const [picked, setPicked] = useState<Set<Group>>(new Set())

  useEffect(() => {
    if (!open) return
    let live = true
    void countSaved().then((c) => {
      if (!live) return
      setCounts(c)
      setPicked(new Set(GROUPS.filter((g) => c[g] > 0)))
    })
    return () => {
      live = false
    }
  }, [open])

  const toggle = (g: Group) =>
    setPicked((s) => {
      const next = new Set(s)
      if (next.has(g)) next.delete(g)
      else next.add(g)
      return next
    })

  return (
    <ResetDialog open={open} onClose={onClose} title={t.reset.allTitle}>
      <p className="muted">{t.reset.allIntro}</p>
      <div className="reset-groups">
        {GROUPS.map((g) => {
          const n = counts?.[g] ?? 0
          return (
            <label key={g} className={`reset-group${n ? '' : ' empty'}`}>
              <input type="checkbox" checked={picked.has(g)} disabled={!n} onChange={() => toggle(g)} />
              <span>
                <strong>{t.reset.groups[g]}</strong>
                <span className="muted">{counts === null ? '…' : n ? t.reset.counts[g](n) : t.reset.nothing}</span>
              </span>
            </label>
          )
        })}
      </div>
      <div className="reset-actions">
        <button type="button" className="btn" onClick={onClose} autoFocus>
          {t.reset.cancel}
        </button>
        <button
          type="button"
          className="btn btn-danger"
          disabled={picked.size === 0}
          onClick={async () => {
            onClose()
            const undo = await resetGroups([...picked])
            showToast({ text: t.reset.done, undo })
          }}
        >
          {t.reset.confirmAll}
        </button>
      </div>
    </ResetDialog>
  )
}
