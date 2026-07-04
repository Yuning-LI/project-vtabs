import { W6_FINGERING_DEFINITION } from './instruments/whistle6.ts'
import { O6_FINGERING_DEFINITION } from './instruments/o6.ts'
import { O12_FINGERING_DEFINITION } from './instruments/o12.ts'
import {
  RECORDER8_BAROQUE_FINGERING_DEFINITION,
  RECORDER8_GERMAN_FINGERING_DEFINITION
} from './instruments/recorder8.ts'
import type {
  FingeringInstrumentDefinition,
  ResolvedFingering
} from './types.ts'

const FINGERING_DEFINITIONS = {
  [RECORDER8_BAROQUE_FINGERING_DEFINITION.id]: RECORDER8_BAROQUE_FINGERING_DEFINITION,
  [RECORDER8_GERMAN_FINGERING_DEFINITION.id]: RECORDER8_GERMAN_FINGERING_DEFINITION,
  [W6_FINGERING_DEFINITION.id]: W6_FINGERING_DEFINITION,
  [O6_FINGERING_DEFINITION.id]: O6_FINGERING_DEFINITION,
  [O12_FINGERING_DEFINITION.id]: O12_FINGERING_DEFINITION
} as const satisfies Record<string, FingeringInstrumentDefinition>

export type FingeringInstrumentId = keyof typeof FINGERING_DEFINITIONS

export function getFingeringInstrumentDefinition(
  instrumentId: FingeringInstrumentId
) {
  return FINGERING_DEFINITIONS[instrumentId]
}

export function getFingeringInstrumentDefinitions() {
  return Object.values(FINGERING_DEFINITIONS)
}

export function resolveFingering(input: {
  instrumentId: FingeringInstrumentId
  midi: number
  modelId?: string | null
  systemId?: string | null
}): ResolvedFingering | null {
  const instrument = getFingeringInstrumentDefinition(input.instrumentId)
  const model =
    instrument.models.find(item => item.id === input.modelId) ??
    instrument.models[0]
  const system =
    model?.systems.find(item => item.id === input.systemId) ??
    model?.systems[0]
  const entry = system?.map[input.midi]
  const state = Array.isArray(entry) ? entry[0] : entry

  if (!model || !system || !state) {
    return null
  }

  return {
    instrument,
    model,
    system,
    state
  }
}
