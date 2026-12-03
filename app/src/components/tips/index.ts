import type { ComponentType } from 'react'
import { AnswerCheck } from './AnswerCheck'
import { FigureGrow } from './FigureGrow'
import { FigureHidden } from './FigureHidden'
import { FoldSheet } from './FoldSheet'
import { PaperPunch } from './PaperPunch'
import { MirrorFlip } from './MirrorFlip'
import { WaterFlip } from './WaterFlip'
import { CubePaint } from './CubePaint'
import { DiceNet } from './DiceNet'
import { DiceOptions } from './DiceOptions'
import { DiceRound } from './DiceRound'
import { DiceSame } from './DiceSame'
import { DiceSeen } from './DiceSeen'
import { DiceSeven } from './DiceSeven'
import { DiceTwo } from './DiceTwo'
import { CountFan } from './CountFan'
import { FigNumbers } from './FigNumbers'
import { MatrixColumns } from './MatrixColumns'
import { LetterColumns } from './LetterColumns'
import { RowColumn } from './RowColumn'
import { PyramidMirror } from './PyramidMirror'
import { VennPairs } from './VennPairs'
import { RowCount } from './RowCount'
import { AgeLine } from './AgeLine'
import { Syllogism } from './Syllogism'
import { CubeColours } from './CubeColours'
import { FigureShade } from './FigureShade'
import { FigureTurn } from './FigureTurn'
import { GrowthShapes } from './GrowthShapes'
import { HopArrows } from './HopArrows'
import { NumberGrid } from './NumberGrid'
import { OrderOfOps } from './OrderOfOps'
import { ShrinkFlip } from './ShrinkFlip'
import { VennParts } from './VennParts'
import { ZigZagSplit } from './ZigZagSplit'

/** `label` describes the picture for screen readers. */
export type VisualProps = { step: number; label: string }

/**
 * Visuals for the Learn page tips, keyed by the `visual` id in a topic's meta JSON. Their step
 * buttons and labels are in lib/i18n (tipVisuals); a visual with no buttons has its own controls.
 */
export const TIP_VISUALS: Record<string, ComponentType<VisualProps>> = {
  hop: HopArrows,
  growth: GrowthShapes,
  shrink: ShrinkFlip,
  zigzag: ZigZagSplit,
  grid: NumberGrid,
  check: AnswerCheck,
  figTurn: FigureTurn,
  figShade: FigureShade,
  figGrow: FigureGrow,
  order: OrderOfOps,
  figHidden: FigureHidden,
  venn: VennParts,
  figFold: FoldSheet,
  figPunch: PaperPunch,
  figMirror: MirrorFlip,
  figWater: WaterFlip,
  cubePaint: CubePaint,
  diceNet: DiceNet,
  diceSeen: DiceSeen,
  diceRound: DiceRound,
  diceTwo: DiceTwo,
  diceSame: DiceSame,
  diceSeven: DiceSeven,
  diceOptions: DiceOptions,
  countFan: CountFan,
  cubeColours: CubeColours,
  figNumbers: FigNumbers,
  matrix: MatrixColumns,
  letterMatrix: LetterColumns,
  letterValues: RowColumn,
  pyramid: PyramidMirror,
  vennPairs: VennPairs,
  rowCount: RowCount,
  ageLine: AgeLine,
  syllogism: Syllogism,
}
