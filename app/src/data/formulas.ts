import en from './formulas.json'
import kn from './formulas.kn.json'
import type { Locale } from '../lib/i18n'

/**
 * The rule cards on the Formulas & facts page (/facts): every MAT formula and rule from the formula
 * poster, by tab. Text is in formulas.json, its Kannada in formulas.kn.json, card by card and line by line.
 */

export const FORMULA_TABS = ['numbers', 'reasoning', 'figures'] as const
export type FormulaTab = (typeof FORMULA_TABS)[number]

/** A line of a card: a rule (**…** is bold), or a worked example. */
export type FormulaLine = string | { eg: string }

/** A table's rows; the first row is its heading. */
export type FormulaTable = string[][]

export interface FormulaText {
  id: string
  title: string
  formulas?: string[]
  lines: FormulaLine[]
  tables?: FormulaTable[]
  /** Lines under the tables. */
  after?: string[]
}

export interface FormulaCard extends FormulaText {
  tab: FormulaTab
  /** The chapters it is for (topic ids), linked under the card. */
  chapters: string[]
  /** Drawn by the page: the alphabet with places, or a link to the Shapes page. */
  special?: 'alphabet' | 'shapes'
}

export const FORMULA_CARDS = en.cards as FormulaCard[]
export const FORMULA_CARDS_KN = kn.cards as FormulaText[]

/** A card's words in the chosen language (Kannada falls back to English for a card it lacks). */
export function formulaText(card: FormulaCard, lang: Locale): FormulaText {
  if (lang !== 'kn') return card
  return FORMULA_CARDS_KN.find((c) => c.id === card.id) ?? card
}

export const formulaCards = (tab: FormulaTab) => FORMULA_CARDS.filter((c) => c.tab === tab)

/** "**a** b" → ['', 'a', ' b']: the odd parts are bold, as in a Rich dictionary entry. */
export const boldParts = (s: string) => s.split('**')
