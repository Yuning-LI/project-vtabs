import {
  O6_FINGERING_SYMBOL_DICT,
  O6_MIDI_TO_NAME,
  O6_MIDI_TO_SYMBOL_INDEX,
  type O6FingeringState
} from '../../runtime-core/visual/o6FingeringData.ts'
import { PUBLIC_O6_FINGERING_VISUAL_SPEC } from '../../runtime-core/visual/o6PublicVisualSpec.ts'
import type {
  FingeringControlState,
  FingeringInstrumentDefinition,
  FingeringMap,
  FingeringState,
  FingeringVisualSpec
} from '../types.ts'

export const O6_FINGERING_VISUAL_SPEC: FingeringVisualSpec = {
  id: 'o6-classic-public',
  ...PUBLIC_O6_FINGERING_VISUAL_SPEC
}

export const O6_FINGERING_MAP: FingeringMap = Object.fromEntries(
  Object.entries(O6_MIDI_TO_SYMBOL_INDEX).map(([midi, symbolIndex]) => {
    const pitchMidi = Number(midi)
    const state = O6_FINGERING_SYMBOL_DICT[symbolIndex]
    return [pitchMidi, state ? buildO6FingeringState(pitchMidi, state) : undefined]
  }).filter((entry): entry is [number, FingeringState] => Boolean(entry[1]))
)

export const O6_FINGERING_DEFINITION: FingeringInstrumentDefinition = {
  id: 'o6',
  family: 'ocarina',
  label: '6-Hole Ocarina',
  models: [
    {
      id: 'standard',
      label: '6-hole ocarina',
      writtenPitchOffsetSemitones: 0,
      soundingPitchOffsetSemitones: 0,
      range: {
        writtenMidiMin: 71,
        writtenMidiMax: 89
      },
      systems: [
        {
          id: 'standard',
          label: 'Standard fingering',
          map: O6_FINGERING_MAP,
          visualSpec: O6_FINGERING_VISUAL_SPEC
        }
      ]
    }
  ]
}

export function getO6FingeringState(midi: number) {
  const state = O6_FINGERING_MAP[midi]
  return Array.isArray(state) ? state[0] : state ?? null
}

export function formatO6DisplayPitch(midi: number) {
  const value = O6_MIDI_TO_NAME[midi]
  if (!value) {
    return String(midi)
  }

  return `${value.letter}${value.octave}`
}

function buildO6FingeringState(
  pitchMidi: number,
  state: O6FingeringState
): FingeringState {
  const controls = O6_FINGERING_VISUAL_SPEC.holeOrder.reduce<Record<string, FingeringControlState>>(
    (next, holeId, index) => {
      next[holeId] = state[index] === 1 ? 'closed' : 'open'
      return next
    },
    {}
  )

  return {
    pitchMidi,
    label: formatO6DisplayPitch(pitchMidi),
    controls
  }
}
