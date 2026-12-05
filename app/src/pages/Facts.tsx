import { Page } from '../components/Page'
import { Rich } from '../components/Rich'
import { CUBE_LAST_DIGIT, CUBE_ROOTS, FACT_TABS, HUNDRED, PRIMES, PRIMES_BY_TEN, PRIME_TRAPS, SQUARE_AND_CUBE, SQUARE_ROOTS } from '../data/facts'
import type { FactTab, FactView } from '../data/facts'
import { FORMULA_TABS, boldParts, formulaCards, formulaText } from '../data/formulas'
import type { FormulaCard, FormulaTab, FormulaTable } from '../data/formulas'
import { getTopic } from '../data/topics'
import { useLocale, useT } from '../lib/i18n'
import { href } from '../lib/router'

const PRIME_SET = new Set(PRIMES)
const TRAP_SET = new Set(PRIME_TRAPS.map(([n]) => n))

function Primes() {
  const t = useT().facts
  return (
    <>
      <h2 className="facts-title">{t.primesTitle}</h2>
      <p className="muted facts-intro">
        <Rich parts={t.primesIntro} />
      </p>
      <section className="card">
        <ol className="hundred" aria-label={t.gridLabel}>
          {HUNDRED.map((n) => (
            <li key={n} className={PRIME_SET.has(n) ? 'prime' : TRAP_SET.has(n) ? 'trap' : undefined}>
              {n}
            </li>
          ))}
        </ol>
        <p className="facts-legend muted">
          <span>
            <span className="swatch prime" aria-hidden />
            {t.legendPrime}
          </span>
          <span>
            <span className="swatch trap" aria-hidden />
            {t.legendTrap}
          </span>
        </p>
      </section>

      <h3 className="section-title">{t.byTens}</h3>
      <ul className="by-tens">
        {PRIMES_BY_TEN.map((r) => (
          <li key={r.from}>
            <span className="muted">
              {r.from}–{r.to}
            </span>
            <b>{r.primes.join('  ')}</b>
            <span className="count">{r.primes.length}</span>
          </li>
        ))}
      </ul>

      <section className="card trick-card warn">
        <h3>{t.trapsTitle}</h3>
        <div className="trap-list">
          {PRIME_TRAPS.map(([n, a, b]) => (
            <span key={n}>
              {n} = {a} × {b}
            </span>
          ))}
        </div>
        <ul>
          {t.primeTips.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>
    </>
  )
}

function Squares() {
  const t = useT().facts
  return (
    <>
      <h2 className="facts-title">{t.squaresTitle}</h2>
      <p className="muted facts-intro">{t.squaresIntro}</p>
      <ul className="power-grid">
        {SQUARE_ROOTS.map((n) => (
          <li key={n} className={n % 10 === 5 ? 'hl' : undefined}>
            <span>{n}²</span>
            <b>{n * n}</b>
          </li>
        ))}
      </ul>

      <h3 className="section-title">{t.tricks}</h3>
      <section className="card trick-card warn">
        <h3>{t.fiveTitle}</h3>
        <p>
          <Rich parts={t.fiveBody} />
        </p>
      </section>
      <section className="card trick-card">
        <h3>{t.gapsTitle}</h3>
        <p>{t.gapsBody}</p>
        <p className="gaps" aria-hidden>
          {[1, 2, 3, 4, 5].map((n) => (
            <span key={n}>
              <b>{n * n}</b>
              {n < 5 && <span className="gap">+{2 * n + 1}</span>}
            </span>
          ))}
        </p>
      </section>
      <section className="card trick-card">
        <h3>{t.neverTitle}</h3>
        <p>
          <Rich parts={t.neverBody} />
        </p>
      </section>
    </>
  )
}

function Cubes() {
  const t = useT().facts
  return (
    <>
      <h2 className="facts-title">{t.cubesTitle}</h2>
      <p className="muted facts-intro">{t.cubesIntro}</p>
      <ul className="power-grid power-grid-2">
        {CUBE_ROOTS.map((n) => (
          <li key={n}>
            <span>{n}³</span>
            <b>{n ** 3}</b>
          </li>
        ))}
      </ul>

      <h3 className="section-title">{t.tricks}</h3>
      <section className="card trick-card warn">
        <h3>{t.lastDigitTitle}</h3>
        <ul className="last-digits">
          {CUBE_LAST_DIGIT.map(([d, c]) => (
            <li key={d} className={d === c ? undefined : 'hl'} aria-label={t.lastDigitLabel(d, c)}>
              {d} → {c}
            </li>
          ))}
        </ul>
        <p>
          <Rich parts={t.lastDigitBody} />
        </p>
      </section>
      <section className="card trick-card">
        <h3>{t.bothTitle}</h3>
        <div className="trap-list">
          {SQUARE_AND_CUBE.map(([n, s, c]) => (
            <span key={n}>
              {n} = {s}² = {c}³
            </span>
          ))}
        </div>
        <p>{t.bothBody}</p>
      </section>
    </>
  )
}

const VIEWS: Record<FactTab, () => React.JSX.Element> = {
  primes: Primes,
  squares: Squares,
  cubes: Cubes,
}

const LETTERS = Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i))

const Bold = ({ s }: { s: string }) => <Rich parts={boldParts(s)} />

function FormulaTableView({ rows }: { rows: FormulaTable }) {
  const [head, ...body] = rows
  return (
    <div className="formula-table-wrap">
      <table className="formula-table">
        <thead>
          <tr>
            {head.map((c, i) => (
              <th key={i}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((r, i) => (
            <tr key={i}>
              {/* The first column names each row, unless the table is a single row of values. */}
              {r.map((c, j) =>
                j === 0 && body.length > 1 ? (
                  <th key={j}>{c}</th>
                ) : (
                  <td key={j} className={c.length <= 12 ? 'formula-nowrap' : undefined}>
                    {c}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** One card of rules: its formulas, lines, tables, and links to its chapters (left out when printed). */
function FormulaCardView({ card }: { card: FormulaCard }) {
  const tr = useT()
  const t = tr.facts
  const x = formulaText(card, useLocale())
  return (
    <section className="card formula-card">
      <h3>{x.title}</h3>
      {card.special === 'alphabet' && (
        <div className="alphabet-grid">
          {LETTERS.map((c, i) => (
            <span key={c}>
              <b>{c}</b>
              <span>{i + 1}</span>
              <span className="muted" title={tr.learn.backwards}>
                {LETTERS[25 - i]}
              </span>
            </span>
          ))}
        </div>
      )}
      {x.formulas?.map((f) => (
        <p key={f} className="formula-f">
          {f}
        </p>
      ))}
      <ul className="formula-lines">
        {x.lines.map((l, i) =>
          typeof l === 'string' ? (
            <li key={i}>
              <Bold s={l} />
            </li>
          ) : (
            <li key={i} className="formula-eg">
              {l.eg}
            </li>
          ),
        )}
      </ul>
      {x.tables?.map((rows, i) => (
        <FormulaTableView key={i} rows={rows} />
      ))}
      {x.after && (
        <ul className="formula-lines">
          {x.after.map((l, i) => (
            <li key={i}>
              <Bold s={l} />
            </li>
          ))}
        </ul>
      )}
      {(card.special === 'shapes' || card.chapters.length > 0) && (
        <div className="formula-links no-print">
          {card.special === 'shapes' && <a href={href('shapes')}>{t.shapesLink}</a>}
          {card.chapters.map((id) => {
            const topic = getTopic(id)
            if (!topic) return null
            return (
              <a key={id} href={href(`mat/${id}/learn`)}>
                {tr.common.chapterShort(topic.chapter)} {tr.chapters[topic.chapter] ?? topic.name} →
              </a>
            )
          })}
        </div>
      )}
    </section>
  )
}

function FormulaGroup({ tab }: { tab: FormulaTab }) {
  return (
    <div className="formula-grid">
      {formulaCards(tab).map((c) => (
        <FormulaCardView key={c.id} card={c} />
      ))}
    </div>
  )
}

/** Every card on one sheet, for a teacher to print: shown only when printing. */
function PrintSheet() {
  const t = useT().facts
  return (
    <div className="formula-print" aria-hidden>
      <h1>{t.printTitle}</h1>
      <p className="formula-check">
        <Rich parts={t.checkFirst} />
      </p>
      {FORMULA_TABS.map((k) => (
        <section key={k}>
          <h2 className="section-title">{t.groups[k]}</h2>
          <FormulaGroup tab={k} />
        </section>
      ))}
    </div>
  )
}

/** Which top tab a view is under: the number views (rules, primes, squares, cubes) are all "Numbers". */
const groupOf = (v: FactView): FormulaTab => (v === 'reasoning' || v === 'figures' ? v : 'numbers')

/**
 * Formulas & facts (/facts/<view>): every MAT rule and formula, in three tabs (Numbers, Reasoning,
 * Figures), with the primes, squares and cubes to learn by heart under Numbers. Prints as one sheet.
 */
export function Facts({ view }: { view: FactView }) {
  const t = useT().facts
  const group = groupOf(view)
  const NumberView = view === 'primes' || view === 'squares' || view === 'cubes' ? VIEWS[view] : undefined
  return (
    <Page title={t.title} back="mat">
      <div className="no-print">
        <nav className="facts-tabs" aria-label={t.tabsLabel}>
          {FORMULA_TABS.map((k) => (
            <a key={k} href={href(`facts/${k}`)} aria-current={k === group ? 'page' : undefined}>
              {t.groups[k]}
            </a>
          ))}
        </nav>
        {group === 'numbers' && (
          <nav className="facts-tabs shape-steps" aria-label={t.numbersLabel}>
            {(['numbers', ...FACT_TABS] as const).map((k) => (
              <a key={k} href={href(`facts/${k}`)} aria-current={k === view ? 'page' : undefined}>
                {k === 'numbers' ? t.rules : t.tabs[k]}
              </a>
            ))}
          </nav>
        )}
        {NumberView ? (
          <NumberView />
        ) : (
          <>
            {group === 'reasoning' && (
              <p className="card trick-card warn formula-check">
                <Rich parts={t.checkFirst} />
              </p>
            )}
            <FormulaGroup tab={group} />
            <div className="formula-bar">
              <button className="btn btn-ghost" type="button" onClick={() => window.print()}>
                <span aria-hidden>🖨️</span> {t.print}
              </button>
            </div>
          </>
        )}
      </div>
      <PrintSheet />
    </Page>
  )
}
