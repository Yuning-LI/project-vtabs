import {
  RECORDER8_FINGERING_DICT,
  type Recorder8FingeringStateData
} from '../../runtime-core/visual/recorder8FingeringData.ts'
import { PUBLIC_RECORDER8_FINGERING_VISUAL_SPEC } from '../../runtime-core/visual/recorder8PublicVisualSpec.ts'
import type {
  FingeringControlState,
  FingeringInstrumentDefinition,
  FingeringMap,
  FingeringState,
  FingeringVisualSpec
} from '../types.ts'

export const RECORDER8_FINGERING_VISUAL_SPEC: FingeringVisualSpec = {
  id: 'recorder8-classic-public',
  ...PUBLIC_RECORDER8_FINGERING_VISUAL_SPEC
}

export const RECORDER8_BAROQUE_FINGERING_MAP = buildRecorder8FingeringMap('B')
export const RECORDER8_GERMAN_FINGERING_MAP = buildRecorder8FingeringMap('G')

export const RECORDER8_BAROQUE_FINGERING_DEFINITION: FingeringInstrumentDefinition = {
  id: 'r8b',
  family: 'recorder',
  label: 'Recorder (Baroque)',
  models: [
    {
      id: 'standard',
      label: 'Baroque fingering',
      writtenPitchOffsetSemitones: 0,
      soundingPitchOffsetSemitones: 0,
      range: {
        writtenMidiMin: 72,
        writtenMidiMax: 98
      },
      systems: [
        {
          id: 'baroque',
          label: 'Baroque fingering',
          map: RECORDER8_BAROQUE_FINGERING_MAP,
          visualSpec: RECORDER8_FINGERING_VISUAL_SPEC
        }
      ]
    }
  ]
}

export const RECORDER8_GERMAN_FINGERING_DEFINITION: FingeringInstrumentDefinition = {
  id: 'r8g',
  family: 'recorder',
  label: 'Recorder (German)',
  models: [
    {
      id: 'standard',
      label: 'German fingering',
      writtenPitchOffsetSemitones: 0,
      soundingPitchOffsetSemitones: 0,
      range: {
        writtenMidiMin: 72,
        writtenMidiMax: 98
      },
      systems: [
        {
          id: 'german',
          label: 'German fingering',
          map: RECORDER8_GERMAN_FINGERING_MAP,
          visualSpec: RECORDER8_FINGERING_VISUAL_SPEC
        }
      ]
    }
  ]
}

export function getRecorder8FingeringState(system: 'B' | 'G', midi: number) {
  const map = system === 'B' ? RECORDER8_BAROQUE_FINGERING_MAP : RECORDER8_GERMAN_FINGERING_MAP
  const state = map[midi]
  return Array.isArray(state) ? state[0] : state ?? null
}

export function formatRecorder8DisplayPitch(midi: number) {
  const names = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
  const normalized = ((midi % 12) + 12) % 12
  const octave = Math.floor(midi / 12) - 1
  return `${names[normalized]}${octave}`
}

function buildRecorder8FingeringMap(system: 'B' | 'G'): FingeringMap {
  return Object.fromEntries(
    Object.entries(RECORDER8_FINGERING_DICT)
      .filter(([key]) => key.endsWith(system))
      .map(([key, state]) => {
        const pitchMidi = Number(key.slice(0, -1))
        return [pitchMidi, buildRecorder8FingeringState(pitchMidi, state)]
      })
  )
}

function buildRecorder8FingeringState(
  pitchMidi: number,
  state: Recorder8FingeringStateData
): FingeringState {
  const controls = RECORDER8_FINGERING_VISUAL_SPEC.holeOrder.reduce<Record<string, FingeringControlState>>(
    (next, holeId, index) => {
      next[holeId] = state.controls[index] === 1 ? 'closed' : 'open'
      return next
    },
    {}
  )

  return {
    pitchMidi,
    label: formatRecorder8DisplayPitch(pitchMidi),
    controls,
    markers: state.markers
  }
}
