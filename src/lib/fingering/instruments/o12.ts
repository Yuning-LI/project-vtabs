import {
  O12_FINGERING_DICT,
  O12_MIDI_TO_NAME,
  type O12FingeringState
} from '../../runtime-core/visual/o12FingeringData.ts'
import { PUBLIC_O12_FINGERING_VISUAL_SPEC } from '../../runtime-core/visual/o12PublicVisualSpec.ts'
import type {
  FingeringControlState,
  FingeringInstrumentDefinition,
  FingeringMap,
  FingeringState,
  FingeringVisualSpec
} from '../types.ts'

const O12_DISPLAY_OCTAVE_OFFSET = 1

export const O12_FINGERING_VISUAL_SPEC: FingeringVisualSpec = {
  id: 'o12-classic-public',
  ...PUBLIC_O12_FINGERING_VISUAL_SPEC
}

export const O12_FINGERING_MAP: FingeringMap = Object.fromEntries(
  Object.entries(O12_FINGERING_DICT).map(([midi, state]) => {
    const pitchMidi = Number(midi)
    return [pitchMidi, buildO12FingeringState(pitchMidi, state)]
  })
)

export const O12_FINGERING_DEFINITION: FingeringInstrumentDefinition = {
  id: 'o12',
  family: 'ocarina',
  label: '12-Hole Ocarina',
  models: [
    {
      id: 'standard',
      label: '12-hole ocarina',
      writtenPitchOffsetSemitones: 0,
      soundingPitchOffsetSemitones: 0,
      range: {
        writtenMidiMin: 57,
        writtenMidiMax: 77
      },
      systems: [
        {
          id: 'standard',
          label: 'Standard fingering',
          map: O12_FINGERING_MAP,
          visualSpec: O12_FINGERING_VISUAL_SPEC
        }
      ]
    }
  ]
}

export function getO12FingeringState(midi: number) {
  const state = O12_FINGERING_MAP[midi]
  return Array.isArray(state) ? state[0] : state ?? null
}

export function formatO12DisplayPitch(midi: number) {
  const value = O12_MIDI_TO_NAME[midi]
  if (!value) {
    return String(midi)
  }

  return `${value.letter}${value.octave + O12_DISPLAY_OCTAVE_OFFSET}`
}

function buildO12FingeringState(
  pitchMidi: number,
  state: O12FingeringState
): FingeringState {
  const controls = O12_FINGERING_VISUAL_SPEC.holeOrder.reduce<Record<string, FingeringControlState>>(
    (next, holeId, index) => {
      next[holeId] = state[index] === 1 ? 'closed' : 'open'
      return next
    },
    {}
  )

  return {
    pitchMidi,
    label: formatO12DisplayPitch(pitchMidi),
    controls
  }
}
