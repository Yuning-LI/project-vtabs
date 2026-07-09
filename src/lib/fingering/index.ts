export {
  getFingeringInstrumentDefinition,
  getFingeringInstrumentDefinitions,
  resolveFingering,
  type FingeringInstrumentId
} from './registry.ts'
export {
  RECORDER8_BAROQUE_FINGERING_DEFINITION,
  RECORDER8_BAROQUE_FINGERING_MAP,
  RECORDER8_FINGERING_VISUAL_SPEC,
  RECORDER8_GERMAN_FINGERING_DEFINITION,
  RECORDER8_GERMAN_FINGERING_MAP,
  formatRecorder8DisplayPitch,
  getRecorder8FingeringState
} from './instruments/recorder8.ts'
export {
  W6_FINGERING_DEFINITION,
  W6_FINGERING_MAP,
  W6_FINGERING_VISUAL_SPEC,
  formatW6DisplayPitch,
  getW6FingeringState
} from './instruments/whistle6.ts'
export {
  O6_FINGERING_DEFINITION,
  O6_FINGERING_MAP,
  O6_FINGERING_VISUAL_SPEC,
  formatO6DisplayPitch,
  getO6FingeringState
} from './instruments/o6.ts'
export {
  O12_FINGERING_DEFINITION,
  O12_FINGERING_MAP,
  O12_FINGERING_VISUAL_SPEC,
  formatO12DisplayPitch,
  getO12MidiForRuntimeSymbolIndex,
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
