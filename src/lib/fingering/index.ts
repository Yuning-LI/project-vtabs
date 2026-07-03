export {
  getFingeringInstrumentDefinition,
  getFingeringInstrumentDefinitions,
  resolveFingering,
  type FingeringInstrumentId
} from './registry.ts'
export {
  O12_FINGERING_DEFINITION,
  O12_FINGERING_MAP,
  O12_FINGERING_VISUAL_SPEC,
  formatO12DisplayPitch,
  getO12FingeringState
} from './instruments/o12.ts'
export {
  renderFingeringSvg,
  renderFingeringSvgContent,
  renderFingeringSymbol,
  type RenderFingeringSvgOptions
} from './renderer/svgRenderer.ts'
export type {
  FingeringControlState,
  FingeringGradientSpec,
  FingeringGradientStop,
  FingeringHoleVisualSpec,
  FingeringInstrumentDefinition,
  FingeringInstrumentModel,
  FingeringMap,
  FingeringState,
  FingeringSystemDefinition,
  FingeringVisualSpec,
  ResolvedFingering
} from './types.ts'
