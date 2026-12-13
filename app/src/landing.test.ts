import { describe, expect, it } from 'vitest'
import landing from '../public/index.html?raw'
import ogImage from '../../tools/og-image.html?raw'
import { SAT_TOPICS, SAT_PAPERS } from './data/sat'
import { READY_TOPICS, getTopic } from './data/topics'
import { LOCALES, LOCALE_KEY } from './lib/i18n/locale'

/** The Landing page is plain HTML, so its numbers can't read the app's data. These keep them true. */
describe('Landing page numbers', () => {
  it('links to the mock exam', () => {
    expect(landing).toContain('href="/mock"')
  })
  it('counts the MAT chapters', () => {
    expect(landing).toContain(`${READY_TOPICS.length} MAT chapters`)
    expect(landing).toContain(`${READY_TOPICS.length} chapters`)
  })
  it('counts the SAT topics that follow the textbooks (not the "Old syllabus" ones)', () => {
    const topics = SAT_TOPICS.filter((t) => t.chapters.length > 0).length
    expect(landing).toContain(`${topics} SAT topics`)
    expect(landing).toContain(`${topics} revision topics`)
  })
  it('has the same numbers in the link preview image (tools/og-image.html: render it again after a change)', () => {
    const topics = SAT_TOPICS.filter((t) => t.chapters.length > 0).length
    expect(ogImage).toContain(`${READY_TOPICS.length} MAT chapters`)
    expect(ogImage).toContain(`${topics} SAT topics`)
  })
  it('counts the SAT past questions', () => {
    const questions = SAT_PAPERS.reduce((n, p) => n + p.questions.length, 0)
    expect(landing).toContain(`${questions} past exam questions`)
  })
})

describe('Landing page links into the app', () => {
  // The route's name -> the topic field that turns that tool on (App.tsx).
  const TOOL = { try: 'reflect', punch: 'punch' } as const

  it('opens tools that exist', () => {
    const links = [...landing.matchAll(/href="\/mat\/([^/"]+)\/([^/"]+)"/g)]
    expect(links.length).toBeGreaterThan(0)
    for (const [link, topicId, tool] of links) {
      expect(tool in TOOL, link).toBe(true)
      expect(getTopic(topicId)?.[TOOL[tool as keyof typeof TOOL]], link).toBeTruthy()
    }
  })
})

describe('Landing page language buttons', () => {
  it("save the language where the app reads it", () => {
    expect(landing).toContain(`localStorage.getItem('${LOCALE_KEY}')`)
    expect(landing).toContain(`localStorage.setItem('${LOCALE_KEY}'`)
  })
  it('offer every language, at the top and at the end', () => {
    for (const lang of LOCALES) expect(landing.split(`data-lang="${lang}"`).length - 1, lang).toBe(2)
  })
})
