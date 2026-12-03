import { useEffect, useRef, useState } from 'react'
import { BiBlock, BiLabel } from '../components/Bi'
import { CutScene } from '../components/CutScene'
import type { CutHandle } from '../components/CutScene'
import { Page } from '../components/Page'
import { cellKey, CUT_SIZES, faceCounts, hiddenCount, inBox, neighbour, parseKey, wholeCube } from '../lib/cubeCut'
import type { BlockKind, Blocks, Square, V3 } from '../lib/cubeCut'
import { DICTS, useLocale, useShowBoth, useT } from '../lib/i18n'
import type { Dict } from '../lib/i18n'
import { otherLocale } from '../lib/i18n/content'

/** How long a small cube shakes and fades before it is gone. */
const BREAK_MS = 300

type Tool = 'hammer' | 'add'
/** One step to undo: a small cube broken off (with what it was) or one added. */
type Step = { op: 'break'; key: string; kind: BlockKind } | { op: 'add'; key: string }

/** The page's sentences in one language, so EN+ಕ can show them in both. */
function words(t: Dict['cut'], n: number, blocks: Blocks, tool: Tool, ghost: V3 | null, painted: boolean) {
  let broken = 0
  let added = 0
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) for (let z = 0; z < n; z++) if (blocks.get(cellKey([x, y, z])) !== 'orig') broken++
  for (const kind of blocks.values()) if (kind === 'added') added++
  const hidden = hiddenCount(blocks)
  return {
    toolHint: tool === 'hammer' ? t.hammerHint : !ghost ? t.addHint : inBox(ghost, n) ? t.addPlace : t.addOutside(n),
    now: t.now(blocks.size),
    sum: t.sum(n, broken, added),
    note: broken ? `${t.inside(painted)} ${t.hiddenLeft(hidden)}` : t.hiddenStart(hidden, n),
  }
}

/** Cubes cutting (Ch 10): break small cubes off a painted cube one at a time, or put them back, in 3D. */
export function CubeCut() {
  const tr = useT()
  const t = tr.cut
  const lang = useLocale()
  const otherLang = otherLocale(lang)
  const both = useShowBoth()
  const scene = useRef<CutHandle>(null)
  const [n, setN] = useState(3)
  const [blocks, setBlocks] = useState<Blocks>(() => wholeCube(3))
  const [history, setHistory] = useState<Step[]>([])
  const [tool, setToolState] = useState<Tool>('hammer')
  const [ghost, setGhost] = useState<V3 | null>(null)
  const [breaking, setBreaking] = useState<string | null>(null)
  const [painted, setPainted] = useState(true)
  const timer = useRef(0)

  useEffect(() => () => clearTimeout(timer.current), [])

  const startOver = (size: number) => {
    clearTimeout(timer.current)
    setBreaking(null)
    setN(size)
    setBlocks(wholeCube(size))
    setHistory([])
    setGhost(null)
  }

  const setTool = (next: Tool) => {
    setToolState(next)
    setGhost(null)
  }

  const breakOff = (key: string) => {
    const kind = blocks.get(key)
    if (!kind) return
    const done = () => {
      setBreaking(null)
      setBlocks((b) => {
        const next = new Map(b)
        next.delete(key)
        return next
      })
      setHistory((h) => [...h, { op: 'break', key, kind }])
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return done()
    setBreaking(key)
    timer.current = window.setTimeout(done, BREAK_MS)
  }

  const onTap = (q: Square | null) => {
    if (breaking) return
    if (tool === 'hammer') {
      if (q && q.kind !== 'ghost') breakOff(q.cell)
      return
    }
    if (q?.kind === 'ghost' && ghost) {
      if (!inBox(ghost, n)) return
      const key = cellKey(ghost)
      setBlocks((b) => new Map(b).set(key, 'added'))
      setHistory((h) => [...h, { op: 'add', key }])
      setGhost(null)
    } else setGhost(q ? neighbour(parseKey(q.cell), q.axis, q.sign) : null)
  }

  const undo = () => {
    const last = history[history.length - 1]
    if (!last || breaking) return
    setBlocks((b) => {
      const next = new Map(b)
      if (last.op === 'break') next.set(last.key, last.kind)
      else next.delete(last.key)
      return next
    })
    setHistory((h) => h.slice(0, -1))
    setGhost(null)
  }

  const counts = faceCounts(blocks, n)
  const w = words(t, n, blocks, tool, ghost, painted)
  const w2 = both ? words(DICTS[otherLang].cut, n, blocks, tool, ghost, painted) : undefined
  const ghostOk = !!ghost && inBox(ghost, n)

  return (
    <Page title={t.title} back="mat">
      <section className="card explore-card">
        <div className="fold-wrap">
          <CutScene
            ref={scene}
            n={n}
            blocks={blocks}
            ghost={ghost}
            ghostOk={ghostOk}
            breaking={breaking}
            painted={painted}
            aim={tool === 'hammer'}
            label={t.scene}
            onTap={onTap}
          />
          <div className="explore-zoom">
            <button type="button" className="btn icon" onClick={() => scene.current?.turn(30)} aria-label={t.turnLeft} title={t.turnLeft}>
              ◀
            </button>
            <button type="button" className="btn icon" onClick={() => scene.current?.turn(-30)} aria-label={t.turnRight} title={t.turnRight}>
              ▶
            </button>
            <button type="button" className="btn icon" onClick={() => scene.current?.reset()} aria-label={t.reset} title={t.reset}>
              ⟲
            </button>
          </div>
        </div>
        <p className="explore-hint muted">{t.hint}</p>

        <div className="explore-seg cut-tools" role="group" aria-label={t.tool}>
          {(['hammer', 'add'] as const).map((k) => (
            <button key={k} type="button" aria-pressed={tool === k} onClick={() => setTool(k)}>
              <span className="cut-tool-icon" aria-hidden>
                {k === 'hammer' ? '🔨' : '➕'}
              </span>
              <BiLabel get={(d) => d.cut[k]} />
            </button>
          ))}
        </div>
        <div className={`cut-tool-hint${ghost && !ghostOk ? ' warn' : ''}`} aria-live="polite">
          <BiBlock text={w.toolHint} other={w2?.toolHint} lang={lang} otherLang={otherLang} />
        </div>
        <div className="cut-actions">
          <button type="button" className="btn" onClick={undo} disabled={!history.length}>
            <span aria-hidden>↶</span> <BiLabel get={(d) => d.cut.undo} />
          </button>
          <button type="button" className="btn" onClick={() => startOver(n)} disabled={!history.length}>
            <BiLabel get={(d) => d.cut.again} />
          </button>
        </div>

        <label className="explore-switch">
          <input type="checkbox" checked={painted} onChange={(e) => setPainted(e.target.checked)} />
          <span>
            <BiLabel get={(d) => d.cut.painted} />
          </span>
        </label>
        <ul className="explore-legend cut-legend">
          <li>
            <i className={painted ? 'paint' : 'plain'} />
            <BiLabel get={(d) => (painted ? d.cut.legendPaint : d.cut.legendPlain)} />
          </li>
          <li>
            <i className="new" />
            <BiLabel get={(d) => d.cut.legendInside} />
          </li>
          <li>
            <i className="add" />
            <BiLabel get={(d) => d.cut.legendAdded} />
          </li>
        </ul>

        <div className="cut-counts" aria-live="polite">
          <BiBlock text={w.now} other={w2?.now} lang={lang} otherLang={otherLang} className="cut-total" />
          <BiBlock text={w.sum} other={w2?.sum} lang={lang} otherLang={otherLang} className="muted" />
          {painted && (
            <div className="cut-faces" role="list" aria-label={t.facesLabel}>
              {[3, 2, 1, 0].map((f) => (
                <div key={f} role="listitem">
                  <b>{counts[f]}</b>
                  <span>
                    <BiLabel get={(d) => d.cut.faces(f)} />
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="explore-info">
          <BiBlock text={w.note} other={w2?.note} lang={lang} otherLang={otherLang} />
        </div>
      </section>

      <section className="card explore-panel">
        <div className="explore-group">
          <h2>
            <BiLabel get={(d) => d.cut.size} />
          </h2>
          <div className="explore-seg" role="group" aria-label={t.size}>
            {CUT_SIZES.map((size) => (
              <button key={size} type="button" aria-pressed={size === n} onClick={() => startOver(size)}>
                {size}×{size}×{size}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="card trick-card">
        <BiBlock text={t.rule} other={both ? DICTS[otherLang].cut.rule : undefined} lang={lang} otherLang={otherLang} />
      </section>
    </Page>
  )
}
