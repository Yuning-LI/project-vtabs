import {
  W6_FINGERING_DICT,
  type W6FingeringControlValue,
  type W6FingeringStateData
} from '../../runtime-core/visual/w6FingeringData.ts'
import { PUBLIC_W6_FINGERING_VISUAL_SPEC } from '../../runtime-core/visual/w6PublicVisualSpec.ts'
import type {
  FingeringControlState,
  FingeringInstrumentDefinition,
  FingeringMap,
  FingeringState,
  FingeringVisualSpec
} from '../types.ts'

export const W6_FINGERING_VISUAL_SPEC: FingeringVisualSpec = {
  id: 'w6-classic-public',
  ...PUBLIC_W6_FINGERING_VISUAL_SPEC
}

export const W6_FINGERING_MAP: FingeringMap = Object.fromEntries(
  Object.entries(W6_FINGERING_DICT).map(([midi, state]) => {
    const pitchMidi = Number(midi)
    return [pitchMidi, buildW6FingeringState(pitchMidi, state)]
  })
)

export const W6_FINGERING_DEFINITION: FingeringInstrumentDefinition = {
  id: 'w6',
  family: 'whistle',
  label: 'Tin Whistle',
  models: [
    {
      id: 'standard',
      label: '6-hole tin whistle',
      writtenPitchOffsetSemitones: 0,
      soundingPitchOffsetSemitones: 0,
      range: {
        writtenMidiMin: 72,
        writtenMidiMax: 103
      },
      systems: [
        {
          id: 'standard',
          label: 'Standard fingering',
          map: W6_FINGERING_MAP,
          visualSpec: W6_FINGERING_VISUAL_SPEC
        }
      ]
    }
  ]
}

export function getW6FingeringState(midi: number) {
  const state = W6_FINGERING_MAP[midi]
  return Array.isArray(state) ? state[0] : state ?? null
}

export function formatW6DisplayPitch(midi: number) {
  const names = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
  const normalized = ((midi % 12) + 12) % 12
  const octave = Math.floor(midi / 12) - 1
  return `${names[normalized]}${octave}`
}

function buildW6FingeringState(
  pitchMidi: number,
  state: W6FingeringStateData
): FingeringState {
  const controls = W6_FINGERING_VISUAL_SPEC.holeOrder.reduce<Record<string, FingeringControlState>>(
    (next, holeId, index) => {
      next[holeId] = toControlState(state.controls[index])
      return next
    },
    {}
  )

  return {
    pitchMidi,
    label: formatW6DisplayPitch(pitchMidi),
    controls,
    markers: state.markers
  }
}

function toControlState(value: W6FingeringControlValue | undefined): FingeringControlState {
  if (value === 1) {
    return 'closed'
  }
  if (value === 2) {
    return 'half'
  }
  return 'open'
}
