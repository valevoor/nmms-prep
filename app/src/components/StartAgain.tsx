import { useT } from '../lib/i18n'

/**
 * "↺ Start again" above a Practice question, once the student is past question 1: back to question 1 of this tab,
 * with a fresh score. Answers already given still count in the chapter's progress and Mistakes.
 */
export function StartAgain({ onRestart }: { onRestart: () => void }) {
  const t = useT()
  return (
    <div className="practice-bar">
      <button
        type="button"
        className="btn start-again"
        onClick={() => {
          if (window.confirm(t.practice.startAgainConfirm)) onRestart()
        }}
      >
        <span aria-hidden>↺</span> {t.practice.startAgain}
      </button>
    </div>
  )
}
