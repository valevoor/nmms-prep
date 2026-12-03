import { useMemo, useState } from 'react'
import { Page } from '../components/Page'
import type { PaperQuestionRef, SatTopic } from '../data/sat'
import { satBookQuestions, satQuestions, satSolved, satTopicName } from '../data/sat'
import { useLocale, useT } from '../lib/i18n'
import { clearPlace, getPlace, resumeIndex, savePlace } from '../lib/practicePlace'
import { recordSatAnswer, satKey, satMistakes, useProgress } from '../lib/progress'
import { href } from '../lib/router'
import type { OptionKey } from '../types'
import { SatExplanation, SatQuestionBody } from '../components/SatQuestion'
import { StartAgain } from '../components/StartAgain'
import { satSource } from '../lib/source'

export type SatPracticeMode = 'book' | 'exam' | 'mistakes'

/**
 * A SAT topic's questions one at a time (/sat/<id>/practice), like MAT's Practice: the Book tab asks the study
 * book's questions and Past exams the papers' ones. Pick an answer to a solved question, see if it's right and how to
 * solve it, then go on. A question without an answer yet is shown as printed, to read and discuss. The Mistakes tab
 * asks again the ones last answered wrong. With no mode asked for, it opens on the book's questions if it has any.
 */
export function SatPractice({ topic, mode: asked }: { topic: SatTopic; mode?: SatPracticeMode }) {
  const t = useT()
  const lang = useLocale()
  const progress = useProgress(satKey(topic.id))
  const all = useMemo(() => satQuestions(topic), [topic])
  const book = useMemo(() => satBookQuestions(topic), [topic])
  const solved = useMemo(() => satSolved(topic), [topic])
  const mistakes = satMistakes(progress, solved)
  const start: SatPracticeMode = book.length > 0 ? 'book' : 'exam'
  // A tab with nothing in it isn't shown, so asking for it opens the first one instead.
  const mode: SatPracticeMode = !asked || (asked === 'book' && !book.length) || (asked === 'exam' && !all.length) ? start : asked
  // The mistakes list is frozen at the first answer, so it doesn't shrink under the student mid-session.
  const [frozen, setFrozen] = useState<PaperQuestionRef[] | null>(null)
  const queue = frozen ?? (mode === 'book' ? book : mode === 'exam' ? all : mistakes)
  const many = topic.chapters.length > 1

  // Book and Past exams keep the student's place, so coming back picks up at the next question (lib/practicePlace.ts).
  const placeKey = mode === 'mistakes' ? null : `sat:${topic.id}:${mode}`
  const [resumed] = useState(() => {
    const place = placeKey ? getPlace(placeKey) : null
    const at = resumeIndex(place, queue.map((x) => x.q.id))
    return { index: at, score: place && at > 0 ? { right: place.right, done: place.done } : { right: 0, done: 0 } }
  })
  const [index, setIndex] = useState(resumed.index)
  const [chosen, setChosen] = useState<OptionKey | undefined>()
  const [score, setScore] = useState(resumed.score)

  const item = queue[index]
  const finished = index >= queue.length
  const correct = chosen !== undefined && chosen === item?.q.answer

  const pick = (k: OptionKey) => {
    if (chosen || !item) return
    if (!frozen) setFrozen(queue)
    setChosen(k)
    const ok = k === item.q.answer
    recordSatAnswer(topic.id, item.q.id, ok)
    setScore((s) => ({ right: s.right + (ok ? 1 : 0), done: s.done + 1 }))
  }

  const next = () => {
    if (!frozen) setFrozen(queue)
    const to = index + 1
    if (placeKey) {
      if (to < queue.length) savePlace(placeKey, { id: queue[to].q.id, index: to, ...score })
      else clearPlace(placeKey)
    }
    setIndex(to)
    setChosen(undefined)
    window.scrollTo(0, 0)
  }

  const restart = () => {
    if (placeKey) clearPlace(placeKey)
    setFrozen(null)
    setIndex(0)
    setChosen(undefined)
    setScore({ right: 0, done: 0 })
    window.scrollTo(0, 0)
  }

  const base = `sat/${topic.id}`
  return (
    <Page title={satTopicName(topic, lang)} back={base} right={<span className="counter">{`${Math.min(index + 1, queue.length)} / ${queue.length}`}</span>}>
      <nav className="tabs" aria-label={t.practice.mode}>
        {(['book', 'exam', 'mistakes'] as SatPracticeMode[])
          .filter((m) => (m === 'book' ? book.length > 0 : m === 'exam' ? all.length > 0 : true))
          .map((m) => (
          <a key={m} className={`tab${m === mode ? ' tab-active' : ''}`} href={href(`${base}/practice/${m}`)} aria-current={m === mode ? 'page' : undefined}>
            {t.practice[m]}
          </a>
        ))}
      </nav>

      {queue.length === 0 ? (
        <section className="card empty">
          <h3>{t.practice.noMistakes}</h3>
          <p className="muted">{t.practice.noMistakesBody}</p>
          <a className="btn btn-primary" href={href(`${base}/practice/${start}`)}>
            {start === 'book' ? t.practice.practiseBook : t.practice.exam}
          </a>
        </section>
      ) : finished ? (
        <section className="card done">
          {score.done > 0 && (
            <p className="big-score">
              {score.right}/{score.done}
            </p>
          )}
          <h3>{score.done > 0 && score.right === score.done ? t.practice.perfect : t.practice.wellDone}</h3>
          <div className="actions">
            {mistakes.length > 0 &&
              (mode === 'mistakes' ? (
                <button className="btn btn-primary" onClick={restart}>
                  {t.practice.retryMistakes(mistakes.length)}
                </button>
              ) : (
                <a className="btn btn-primary" href={href(`${base}/practice/mistakes`)}>
                  {t.practice.retryMistakes(mistakes.length)}
                </a>
              ))}
            {mode !== 'mistakes' && (
              <button className="btn" onClick={restart}>
                {mode === 'book' ? t.practice.bookAgain : t.practice.examAgain}
              </button>
            )}
          </div>
        </section>
      ) : (
        <>
        {(index > 0 || chosen !== undefined) && <StartAgain onRestart={restart} />}
        <section className="card question sat-q" key={item.q.id}>
          <div className="q-head">
            <span className="muted">
              {!item.paper.book && <span className="chip chip-exam">{t.common.realExam}</span>} {satSource(t, item.paper, item.q)}
            </span>
            {many && item.chapter && <span className="muted">{t.sat.fromChapter(item.chapter.cls, t.sat.subjects[item.chapter.subject], item.chapter.no)}</span>}
          </div>
          <SatQuestionBody paper={item.paper} q={item.q} chosen={chosen} onPick={pick} />

          {!item.q.answer && (
            <div className="actions">
              <p className="muted">{t.sat.noAnswerYet}</p>
              <button className="btn btn-primary btn-lg" onClick={next}>
                {index === queue.length - 1 ? t.practice.finish : t.practice.nextQuestion}
              </button>
            </div>
          )}
          {chosen && (
            <div className={`feedback ${correct ? 'feedback-good' : 'feedback-bad'}`} role="status">
              <p className="feedback-title">{correct ? t.common.correct : t.common.notQuite(item.q.answer!)}</p>
              <SatExplanation paper={item.paper} q={item.q} />
              <button className="btn btn-primary btn-lg" onClick={next} autoFocus>
                {index === queue.length - 1 ? t.practice.finish : t.practice.nextQuestion}
              </button>
            </div>
          )}
        </section>
        </>
      )}
    </Page>
  )
}
