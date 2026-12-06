import { useSyncExternalStore } from 'react'
import { del, get, keys, set } from 'idb-keyval'
import { paperQuestions } from '../data/papers'
import type { PaperQuestionRef } from '../data/sat'
import { pastOnly } from '../data/topics'
import type { ReadyTopic } from '../data/topics'
import type { Question } from '../types'

export interface Attempt {
  correct: number
  wrong: number
  lastCorrect: boolean
}

export interface TestResult {
  at: number
  score: number
  total: number
  seconds: number
}

export interface TopicProgress {
  /** Book questions, by id. */
  attempts: Record<string, Attempt>
  /** Past-paper questions, by id. Kept apart so they don't count towards the book total. */
  exam: Record<string, Attempt>
  /** Generated questions answered (they aren't stored one by one). */
  generated: { correct: number; wrong: number }
  /** Questions answered wrong and not yet answered right again. Newest first. */
  mistakes: Question[]
  tests: TestResult[]
  /** Best scores in games such as "Guess the rule", by game id. */
  best: Record<string, number>
  /** SAT flash cards: whether each was known the last time, by card id. */
  flash: Record<string, boolean>
}

const MAX_MISTAKES = 50
const empty = (): TopicProgress => ({ attempts: {}, exam: {}, generated: { correct: 0, wrong: 0 }, mistakes: [], tests: [], best: {}, flash: {} })

const cache = new Map<string, TopicProgress>()
const listeners = new Set<() => void>()
const PREFIX = 'progress:'
const key = (topic: string) => `${PREFIX}${topic}`
/** Bumped by a reset, so a load still in flight doesn't put back what was just cleared. */
let generation = 0

function emit() {
  listeners.forEach((l) => l())
}

async function load(topic: string) {
  const gen = generation
  try {
    const saved = await get<TopicProgress>(key(topic))
    if (saved && gen === generation && !cache.has(topic)) {
      cache.set(topic, { ...empty(), ...saved })
      emit()
    }
  } catch {
    // Storage can be blocked (private mode); the app still works without saving.
  }
}

function update(topic: string, fn: (p: TopicProgress) => TopicProgress) {
  const next = fn(cache.get(topic) ?? empty())
  cache.set(topic, next)
  emit()
  set(key(topic), next).catch(() => {})
}

export function recordAnswer(topic: string, q: Question, correct: boolean) {
  update(topic, (p) => {
    const next: TopicProgress = { ...p }
    if (q.generated) {
      next.generated = { ...p.generated, [correct ? 'correct' : 'wrong']: p.generated[correct ? 'correct' : 'wrong'] + 1 }
    } else {
      const field = q.paper ? 'exam' : 'attempts'
      const a = p[field][q.id] ?? { correct: 0, wrong: 0, lastCorrect: false }
      next[field] = {
        ...p[field],
        [q.id]: { correct: a.correct + (correct ? 1 : 0), wrong: a.wrong + (correct ? 0 : 1), lastCorrect: correct },
      }
    }
    const others = p.mistakes.filter((m) => m.id !== q.id)
    next.mistakes = correct ? others : [q, ...others].slice(0, MAX_MISTAKES)
    return next
  })
}

/** A SAT topic's progress is kept apart from the MAT chapters', under this key. */
export const satKey = (topicId: string) => `sat:${topicId}`

/**
 * A SAT answer. SAT questions aren't the MAT `Question` type, so they are only counted by id, in `exam`;
 * a SAT mistake is a question whose last answer was wrong (see satMistakes).
 */
export function recordSatAnswer(topicId: string, id: string, correct: boolean) {
  update(satKey(topicId), (p) => {
    const a = p.exam[id] ?? { correct: 0, wrong: 0, lastCorrect: false }
    return { ...p, exam: { ...p.exam, [id]: { correct: a.correct + (correct ? 1 : 0), wrong: a.wrong + (correct ? 0 : 1), lastCorrect: correct } } }
  })
}

/** Saves whether a SAT flash card was known. */
export function recordFlash(topicId: string, cardId: string, known: boolean) {
  update(satKey(topicId), (p) => ({ ...p, flash: { ...p.flash, [cardId]: known } }))
}

/** The solved questions answered wrong last time, in paper order. */
export function satMistakes(p: TopicProgress, solved: PaperQuestionRef[]): PaperQuestionRef[] {
  return solved.filter((x) => p.exam[x.q.id]?.lastCorrect === false)
}

/** A SAT topic's progress bar: solved questions right the last time they were answered. */
export function satMastery(p: TopicProgress, solved: PaperQuestionRef[]): { right: number; total: number } {
  return { right: solved.filter((x) => p.exam[x.q.id]?.lastCorrect).length, total: solved.length }
}

export function recordTest(topic: string, result: TestResult) {
  update(topic, (p) => ({ ...p, tests: [...p.tests, result].slice(-20) }))
}

/** Saves a game score if it beats the previous best; returns true for a new record. */
export function recordBest(topic: string, game: string, score: number): boolean {
  const prev = (cache.get(topic) ?? empty()).best[game]
  if (prev !== undefined && prev >= score) return false
  update(topic, (p) => ({ ...p, best: { ...p.best, [game]: score } }))
  return true
}

/** A topic's saved progress (from memory if it is loaded, else from storage), or null if there is none. */
export async function getProgress(topic: string): Promise<TopicProgress | null> {
  const p = cache.get(topic)
  if (p) return p
  try {
    const saved = await get<TopicProgress>(key(topic))
    return saved ? { ...empty(), ...saved } : null
  } catch {
    return null
  }
}

/** Puts a topic's progress back as it was (Undo after a reset), or clears it with null. */
export function setProgress(topic: string, p: TopicProgress | null) {
  generation++
  if (p) {
    cache.set(topic, p)
    set(key(topic), p).catch(() => {})
  } else {
    cache.delete(topic)
    del(key(topic)).catch(() => {})
  }
  emit()
}

/** Whether anything has been saved for a topic. */
export function hasProgress(p: TopicProgress): boolean {
  return (
    Object.keys(p.attempts).length + Object.keys(p.exam).length + p.generated.correct + p.generated.wrong + p.mistakes.length + p.tests.length + Object.keys(p.best).length + Object.keys(p.flash).length > 0
  )
}

/** The ids of every topic with saved progress: MAT chapter ids, and SAT topics as satKey(id). */
export async function savedTopics(): Promise<string[]> {
  const ids = new Set<string>()
  try {
    for (const k of await keys()) if (typeof k === 'string' && k.startsWith(PREFIX)) ids.add(k.slice(PREFIX.length))
  } catch {
    // Storage blocked: only what is in memory.
  }
  for (const [id, p] of cache) if (hasProgress(p)) ids.add(id)
  return [...ids]
}

const loaded = new Set<string>()
const EMPTY = empty()

export function useProgress(topic: string): TopicProgress {
  if (!loaded.has(topic)) {
    loaded.add(topic)
    void load(topic)
  }
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => cache.get(topic) ?? EMPTY,
  )
}

/**
 * The chapter's progress bar: book questions right the last time they were answered, or past-paper
 * ones for a chapter without book questions (`exam`).
 */
export function mastery(p: TopicProgress, topic: ReadyTopic): { right: number; total: number; exam: boolean } {
  if (!pastOnly(topic)) {
    const right = Object.values(p.attempts).filter((a) => a.lastCorrect).length
    return { right, total: topic.questions.length, exam: false }
  }
  const qs = paperQuestions(topic.id)
  return { right: qs.filter((q) => p.exam[q.id]?.lastCorrect).length, total: qs.length, exam: true }
}

export function summarize(p: TopicProgress, bookTotal: number) {
  const book = Object.values(p.attempts)
  // Accuracy counts every answer: book, past-paper and generated questions.
  const all = [...book, ...Object.values(p.exam)]
  const correct = all.reduce((s, a) => s + a.correct, 0) + p.generated.correct
  const answered = correct + all.reduce((s, a) => s + a.wrong, 0) + p.generated.wrong
  return {
    bookDone: book.length,
    bookMastered: book.filter((a) => a.lastCorrect).length,
    bookTotal,
    answered,
    accuracy: answered ? Math.round((100 * correct) / answered) : null,
    best: p.tests.reduce<TestResult | null>((b, t) => (!b || t.score / t.total > b.score / b.total ? t : b), null),
  }
}
