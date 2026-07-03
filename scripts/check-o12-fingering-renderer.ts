import {
  O12_FINGERING_VISUAL_SPEC,
  renderFingeringSvg,
  resolveFingering
} from '../src/lib/fingering/index.ts'

const SAMPLE_MIDI_VALUES = [57, 60, 77] as const

for (const midi of SAMPLE_MIDI_VALUES) {
  const resolved = resolveFingering({
    instrumentId: 'o12',
    midi
  })

  if (!resolved) {
    throw new Error(`Missing O12 fingering for MIDI ${midi}.`)
  }

  const svg = renderFingeringSvg({
    state: resolved.state,
    visualSpec: resolved.system.visualSpec,
    options: {
      idPrefix: `check-o12-${midi}`
    }
  })

  const controlCount = (svg.match(/data-fingering-control=/g) ?? []).length
  if (!svg.includes('<svg') || !svg.includes('<path') || controlCount !== O12_FINGERING_VISUAL_SPEC.holeOrder.length) {
    throw new Error(`Invalid O12 SVG output for MIDI ${midi}.`)
  }

  console.log(`${resolved.state.label}: ${controlCount} controls rendered`)
}
