/** People placed by column and generation (0 = oldest), and the lines between them. */
export interface FamilyTree {
  people: [string, number, number][]
  lines: [string, string, 'child' | 'married' | 'sibling'][]
}

/** One shape in a generated figure. Coordinates are in a 100 × 100 box, y down; angles in degrees, clockwise. */
export interface FigItem {
  shape: 'poly' | 'circle' | 'dot' | 'arrow' | 'flag' | 'ell' | 'plus' | 'dots' | 'rect' | 'text'
  x: number
  y: number
  size: number
  /** Number of sides ('poly') or of dots in the row ('dots'). */
  n?: number
  rot?: number
  /** Mirrored left–right before turning (only changes the look of 'flag' and 'ell'). */
  flip?: boolean
  fill?: 'none' | 'solid' | 'hatch'
  /** 'rect': its height (`size` is its width). */
  h?: number
  /** 'text': what is written (`size` is the font size). */
  label?: string
  /** 'text': what is written when the app is in Kannada. */
  labelKn?: string
}

/** A face of a solid painted a real colour, with thin grid lines across it (Cubes Colouring). */
export interface PaintedFace {
  /** Corners [x1, y1, x2, y2, …] in the 100 × 100 box. */
  pts: number[]
  /** CSS colour of the paint. */
  fill: string
  /** Grid lines [x1, y1, x2, y2]. */
  grid: [number, number, number, number][]
  /** Colour of the grid lines when the paint is too dark for black ones. */
  ink?: string
}

/** A figure drawn by the app: an optional frame (a box, or a circle cut into 4 or 8 parts) and shapes. */
export interface Drawing {
  /** Width of the box (default 100; the height is always 100). */
  w?: number
  frame?: 'square' | 'circle' | 'quad' | 'oct'
  /** Filled parts of a 'quad' or 'oct' frame, numbered clockwise from the top. */
  shaded?: number[]
  items: FigItem[]
  /** Straight lines [x1, y1, x2, y2] in the 100 × 100 box (Hidden Figures). */
  lines?: [number, number, number, number][]
  /** Dotted lines [x1, y1, x2, y2], e.g. the fold line (Figure Fold Transparent Sheet). */
  dashed?: [number, number, number, number][]
  /** Painted faces, drawn first. A drawing with paint sits on a white tile, like a book picture. */
  faces?: PaintedFace[]
}

/** A picture: a PNG cropped from the book (path under public/), '?' for the blank, or a drawing. */
export type Figure = string | Drawing

export type Compass4 = 'N' | 'E' | 'S' | 'W'
export type OptionKey = 'A' | 'B' | 'C' | 'D'
export const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D']

export type PatternId =
  | 'arithmetic'
  | 'second-difference'
  | 'repeating-difference'
  | 'alternating'
  | 'multiply-divide'
  | 'mixed-operation'
  | 'power-plus'
  | 'power-pairs'
  | 'difference-powers'
  | 'prime'
  | 'digit-rule'
  | 'fraction'
  | 'analogy'
  // Letter series (Chapter 21)
  | 'letter-step'
  | 'letter-growing'
  | 'letter-alternating'
  | 'letter-groups'
  | 'letter-block'
  | 'letter-position'
  // Book-only letter patterns (not generated)
  | 'letter-word'
  | 'letter-mixed'
  // Book-only (Chapter 19)
  | 'sum-previous'
  // Odd one out (Chapter 18)
  | 'odd-one'
  // Coding–decoding (Chapter 23)
  | 'code-shift'
  | 'code-steps'
  | 'code-reverse'
  | 'code-opposite'
  | 'code-swap'
  | 'code-shift-reverse'
  | 'code-number'
  // Book-only (not generated)
  | 'code-mixed'
  | 'code-table'
  // Directions (Chapter 31)
  | 'dir-walk'
  | 'dir-distance'
  | 'dir-turns'
  | 'dir-rotate'
  | 'dir-places'
  | 'dir-other'
  // Blood relations (Chapter 32)
  | 'rel-chain'
  | 'rel-other'
  // Calendar (Chapter 34)
  | 'cal-after'
  | 'cal-same-month'
  | 'cal-date'
  | 'cal-count'
  | 'cal-weeks'
  | 'cal-other'
  // Clock (Chapter 35)
  | 'clock-angle'
  | 'clock-mirror'
  | 'clock-together'
  | 'clock-turn'
  | 'clock-gain'
  | 'clock-other'
  // Number sequence counting (Chapter 20)
  | 'seq-count'
  | 'seq-position'
  // Letter–number analogy (Chapter 22)
  | 'ln-sum'
  | 'ln-letter'
  | 'ln-shift'
  | 'ln-other'
  // Arithmetical operations (Chapter 25)
  | 'ops-fill'
  | 'ops-code'
  | 'ops-swap'
  | 'ops-swap-num'
  | 'ops-meaning'
  // Signs and symbols (Chapter 26)
  | 'sign-fill'
  | 'sign-swap'
  // Number patterns (Chapter 15)
  | 'grid-shift'
  // Analogy of figures (Chapter 1)
  | 'fig-rotate'
  | 'fig-mirror'
  | 'fig-sides'
  | 'fig-fill'
  | 'fig-swap'
  | 'fig-count'
  | 'fig-move'
  | 'fig-other'
  | 'grid-flip'
  // Hidden figures (Chapter 3)
  | 'fig-hidden'
  // Superimpose figures (not in the book)
  | 'fig-superimpose'
  // Missing figures (not in the book)
  | 'fig-missing-part'
  // Intersecting figures (Chapter 5)
  | 'venn-count'
  | 'venn-part'
  // Figure fold transparent sheet (Chapter 6)
  | 'fold-sheet'
  // Paper fold and punch (Chapter 7)
  | 'paper-punch'
  // Mirror image (Chapter 8)
  | 'mirror-image'
  // Water image (Chapter 9)
  | 'water-image'
  // Cubes cutting (Chapter 10)
  | 'cube-count'
  | 'cube-area'
  | 'cube-cut'
  | 'cube-paint'
  // Numbers in opposite faces: dice (Chapter 11)
  | 'dice-views'
  | 'dice-net'
  | 'dice-standard'
  // Counting of figures (Chapter 12)
  | 'count-triangles'
  | 'count-squares'
  | 'count-rectangles'
  | 'count-parallelograms'
  | 'count-pentagons'
  // Cubes colouring (Chapter 13)
  | 'colour-faces'
  | 'colour-only'
  | 'colour-common'
  // Figures and number relationship (Chapter 24)
  | 'fignum-rule'
  | 'fignum-path'
  | 'fignum-opposite'
  // Number matrix (Chapter 27)
  | 'mx-row'
  | 'mx-col'
  | 'mx-other'
  // Letter matrix (Chapter 28)
  | 'mx-lstep'
  | 'mx-lcalc'
  | 'mx-lnum'
  // Numbers with letters by a rule (Chapter 29)
  | 'lv-sum'
  | 'lv-diff'
  | 'lv-prod'
  | 'lv-quot'
  | 'lv-pair'
  // Number / letter pyramid (Chapter 30)
  | 'py-shift'
  | 'py-mirror'
  // Venn diagrams (Chapter 33)
  | 'vd-pick'
  | 'vd-name'
  | 'vd-count'
  // Arrangement test (Chapter 36)
  | 'ar-rank'
  | 'ar-order'
  | 'ar-seat'
  | 'ar-clue'
  // Age problems (Chapter 37)
  | 'ag-times'
  | 'ag-sum'
  | 'ag-ratio'
  | 'ag-wu-line'
  | 'ag-wu-gap'
  | 'ag-wu-expr'
  | 'ag-wu-eqn'
  // Statements and decisions (Chapter 38)
  | 'sd-two'
  | 'sd-three'

export interface Question {
  id: string
  /** '?' marks the blank(s). Fractions are written "a/b". */
  terms: string[]
  /** How terms are shown: "1, 4, 9, ?" (series, default) or "A : B :: C : D" (analogy, 4 terms). */
  layout?: 'series' | 'analogy' | 'odd' | 'text'
  /** 'text' layout: the question as a sentence (translated through `kn.prompt`). */
  prompt?: string
  /** 'text' layout: an optional table shown above the prompt, e.g. words and their codes. */
  table?: string[][]
  /** 'text' layout: a second table shown beside the first (Chapter 29's two matrices). */
  table2?: string[][]
  /** A walk to draw in the explanation: moves of [N/E/S/W, distance], from the start. */
  path?: [Compass4, number][]
  /** Places to draw in the explanation: [label, x (east), y (north)]. */
  points?: [string, number, number][]
  /** A dashed line to draw between two points (or 'start' and 'end' of the path). */
  link?: [string, string]
  /** A family tree to draw in the explanation (Blood Relations). */
  tree?: FamilyTree
  /** Age Problems warm-up: a time line under the question, as [years from now, age shown] ('?' for the one asked). */
  ageLine?: [number, string][]
  /** A clock face to draw in the explanation: [hours, minutes]. */
  clock?: [number, number]
  /** A number table the question's groups are taken from (Number Patterns); rows of numbers. */
  grid?: number[][]
  /** A pyramid of letters and numbers the question's groups are read from (Chapter 30); rows from the top. */
  pyramid?: string[][]
  /** Picture questions: the pictures in the question ('?' marks the blank) and, unless the options are words, in the options. */
  figures?: { terms: Figure[]; options?: Record<OptionKey, Figure> }
  options: Record<OptionKey, string>
  answer: OptionKey
  /** One-line rule shown in the explanation. */
  rule: string
  /** Operation between each pair of neighbouring terms (length = terms.length - 1). */
  ops?: string[]
  /** The final calculation that gives the answer. */
  working: string
  pattern: PatternId
  note?: string
  /** Past-paper questions: the paper's id (data/papers.ts) and the question's number in it. */
  paper?: string
  paperNo?: number
  /** Model-paper questions (practice papers, not real exams): the model paper's id (data/papers.ts); `paperNo` is the number printed in its section. */
  model?: string
  /** Book questions only. */
  bookNo?: number
  sourcePage?: number
  keyFrom?: 'book' | 'solved'
  status?: 'needs-review'
  /** Set for questions made by a generator. */
  generated?: boolean
  /** What the student is asked: the missing number (default), the rule, or the wrong number. */
  kind?: 'missing' | 'rule' | 'wrong'
  /** 'wrong' questions: index of the changed term and the value it should have been. */
  wrongIndex?: number
  fix?: string
  /** Step-by-step clues, set by the generators. Book and past-paper questions get theirs from data/clues/ (lib/clues.ts). */
  clues?: string[]
  /** Kannada text, set by the generators. Book questions get theirs from data/mat/*.kn.json instead. */
  kn?: QuestionText
}

/** The translatable words of a question. */
export interface QuestionText {
  prompt?: string
  /** The table's words (headings), for 'text' questions with a table. */
  table?: string[][]
  rule?: string
  working?: string
  note?: string
  /** Only for questions whose options are words (Guess the rule). */
  options?: Record<OptionKey, string>
  /** Generated questions' clues (see Question.clues). */
  clues?: string[]
}

export interface TopicMeta {
  topic: string
  intro: string
  /** `visual` names a picture in components/tips; `caption` is its one-line takeaway. */
  tips: { title: string; body: string; visual?: string; caption?: string }[]
  workedExamples: string[]
  /** What the Learn page's cheat sheet shows: squares, cubes and primes (default), or letter positions. */
  cheatSheet?: 'numbers' | 'alphabet' | 'relations' | 'none'
  /** YouTube videos for the Learn page, in the order to watch them. `tall` is for Shorts, which are portrait;
   *  `shape` picks the drawing on its card; `challenge` marks a puzzle to try last. */
  videos?: { youtube: string; title: string; tall?: boolean; shape?: VideoShape; challenge?: boolean }[]
}

/** The drawing on a Learn video card. */
export type VideoShape = 'triangle' | 'square' | 'rectangle' | 'parallelogram' | 'quadrilateral'
