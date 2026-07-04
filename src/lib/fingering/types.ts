export type FingeringControlState = 'open' | 'closed' | 'half' | 'vent' | 'unused'

export type FingeringHoleVisualSpec = {
  cx: number
  cy: number
  r: number
}

export type FingeringHalfHoleVisualSpec = {
  openSide?: 'left' | 'right'
}

export type FingeringControlStyle = {
  fill: string
  stroke: string
  strokeWidth: number
}

export type FingeringMarkerVisualSpec = {
  path: string
  fill: string
  stroke: string
  strokeWidth: number
}

export type FingeringDecorationVisualSpec =
  | {
      kind: 'path'
      path: string
      fill: string
      stroke: string
      strokeWidth: number
      strokeLineCap?: 'butt' | 'round' | 'square'
      strokeLineJoin?: 'round' | 'miter' | 'bevel'
    }
  | {
      kind: 'ellipse'
      cx: number
      cy: number
      rx: number
      ry: number
      fill: string
      stroke: string
      strokeWidth: number
      strokeLineCap?: 'butt' | 'round' | 'square'
      strokeLineJoin?: 'round' | 'miter' | 'bevel'
    }

export type FingeringGradientStop = {
  offset: string
  color: string
}

export type FingeringGradientSpec = {
  cx: string
  cy: string
  r: string
  fx: string
  fy: string
  stops: readonly FingeringGradientStop[]
}

export type FingeringVisualSpec = {
  id: string
  viewBox: string
  bodyPath: string
  bodyStroke: string
  bodyStrokeWidth?: number
  visualTransform?: string
  openHole: FingeringControlStyle
  closedHole: FingeringControlStyle
  halfHole?: FingeringHalfHoleVisualSpec
  decorations?: readonly FingeringDecorationVisualSpec[]
  gradient: FingeringGradientSpec
  holeOrder: readonly string[]
  holes: Record<string, FingeringHoleVisualSpec>
  markers?: Record<string, FingeringMarkerVisualSpec>
}

export type FingeringState = {
  pitchMidi: number
  label: string
  controls: Record<string, FingeringControlState>
  markers?: readonly string[]
  warnings?: string[]
}

export type FingeringMap = Record<number, FingeringState | FingeringState[]>

export type FingeringSystemDefinition = {
  id: string
  label: string
  map: FingeringMap
  visualSpec: FingeringVisualSpec
}

export type FingeringInstrumentModel = {
  id: string
  label: string
  writtenPitchOffsetSemitones: number
  soundingPitchOffsetSemitones: number
  range: {
    writtenMidiMin: number
    writtenMidiMax: number
  }
  systems: FingeringSystemDefinition[]
}

export type FingeringInstrumentDefinition = {
  id: string
  family: 'ocarina' | 'recorder' | 'whistle' | 'flute' | 'clarinet' | 'saxophone'
  label: string
  models: FingeringInstrumentModel[]
}

export type ResolvedFingering = {
  instrument: FingeringInstrumentDefinition
  model: FingeringInstrumentModel
  system: FingeringSystemDefinition
  state: FingeringState
}
