import {
  O6_FINGERING_VISUAL_SPEC,
  O12_FINGERING_VISUAL_SPEC,
  RECORDER8_FINGERING_VISUAL_SPEC,
  W6_FINGERING_VISUAL_SPEC,
  renderFingeringSvg,
  resolveFingering
} from '../src/lib/fingering/index.ts'

const SAMPLE_CASES = [
  {
    instrumentId: 'o12',
    label: 'O12',
    midiValues: [57, 60, 77],
    expectedControlCount: O12_FINGERING_VISUAL_SPEC.holeOrder.length
  },
  {
    instrumentId: 'o6',
    label: 'O6',
    midiValues: [72, 79, 87],
    expectedControlCount: O6_FINGERING_VISUAL_SPEC.holeOrder.length
  },
  {
    instrumentId: 'w6',
    label: 'W6',
    midiValues: [72, 78, 96],
    expectedControlCount: W6_FINGERING_VISUAL_SPEC.holeOrder.length
  },
  {
    instrumentId: 'r8b',
    label: 'R8B',
    midiValues: [72, 88, 98],
    expectedControlCount: RECORDER8_FINGERING_VISUAL_SPEC.holeOrder.length
  },
  {
    instrumentId: 'r8g',
    label: 'R8G',
    midiValues: [72, 90, 98],
    expectedControlCount: RECORDER8_FINGERING_VISUAL_SPEC.holeOrder.length
  }
] as const

for (const sampleCase of SAMPLE_CASES) {
  for (const midi of sampleCase.midiValues) {
    const resolved = resolveFingering({
      instrumentId: sampleCase.instrumentId,
      midi
    })

    if (!resolved) {
      throw new Error(`Missing ${sampleCase.label} fingering for MIDI ${midi}.`)
    }

    const svg = renderFingeringSvg({
      state: resolved.state,
      visualSpec: resolved.system.visualSpec,
      options: {
        idPrefix: `check-${sampleCase.instrumentId}-${midi}`
      }
    })

    const controlCount = (svg.match(/data-fingering-control=/g) ?? []).length
    if (!svg.includes('<svg') || !svg.includes('<path') || controlCount !== sampleCase.expectedControlCount) {
      throw new Error(`Invalid ${sampleCase.label} SVG output for MIDI ${midi}.`)
    }

    console.log(`${sampleCase.label} ${resolved.state.label}: ${controlCount} controls rendered`)
  }
}
