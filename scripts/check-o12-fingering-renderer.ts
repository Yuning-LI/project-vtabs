import {
  O6_FINGERING_VISUAL_SPEC,
  O12_FINGERING_VISUAL_SPEC,
  RECORDER8_FINGERING_VISUAL_SPEC,
  W6_FINGERING_VISUAL_SPEC,
  getO12MidiForRuntimeSymbolIndex,
  renderFingeringSvg,
  resolveFingering
} from '../src/lib/fingering/index.ts'
import { O12_FINGERING_SYMBOL_DICT } from '../src/lib/runtime-core/visual/o12FingeringData.ts'

const EXPECTED_O12_RUNTIME_SYMBOL_SIGNATURES: Record<number, string> = {
  1: '111111111111',
  2: '111111111110',
  3: '111111111101',
  4: '111111111100',
  5: '111111111001',
  6: '111111111000',
  7: '111111110000',
  8: '111111100000',
  9: '111111001000',
  10: '111111000000',
  11: '111101001000',
  12: '111101000000',
  13: '111001001000',
  14: '111001000000',
  15: '110001000000',
  16: '000001001000',
  17: '010001001000',
  18: '010001000000',
  19: '000001000000',
  20: '000000000000',
  21: '111111110001'
}

const EXPECTED_O12_RUNTIME_SYMBOL_TO_MIDI: Record<number, number> = {
  1: 57,
  2: 58,
  3: 59,
  4: 60,
  5: 61,
  6: 62,
  21: 63,
  7: 64,
  8: 65,
  9: 66,
  10: 67,
  11: 68,
  12: 69,
  13: 70,
  14: 71,
  15: 72,
  17: 73,
  18: 74,
  16: 75,
  19: 76,
  20: 77
}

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

for (const [symbolIndexText, expectedSignature] of Object.entries(EXPECTED_O12_RUNTIME_SYMBOL_SIGNATURES)) {
  const symbolIndex = Number(symbolIndexText)
  const actualState = O12_FINGERING_SYMBOL_DICT[symbolIndex]
  const actualSignature = actualState?.join('')

  if (actualSignature !== expectedSignature) {
    throw new Error(
      `O12 runtime symbol ${symbolIndex} changed: expected ${expectedSignature}, got ${actualSignature ?? 'missing'}.`
    )
  }

  const expectedMidi = EXPECTED_O12_RUNTIME_SYMBOL_TO_MIDI[symbolIndex]
  const actualMidi = getO12MidiForRuntimeSymbolIndex(symbolIndex)
  if (actualMidi !== expectedMidi) {
    throw new Error(
      `O12 runtime symbol ${symbolIndex} MIDI mapping changed: expected ${expectedMidi}, got ${actualMidi ?? 'missing'}.`
    )
  }

  const resolved = resolveFingering({
    instrumentId: 'o12',
    midi: expectedMidi
  })
  const resolvedSignature = resolved
    ? O12_FINGERING_VISUAL_SPEC.holeOrder
        .map(holeId => (resolved.state.controls[holeId] === 'closed' ? '1' : '0'))
        .join('')
    : null

  if (resolvedSignature !== expectedSignature) {
    throw new Error(
      `O12 MIDI ${expectedMidi} no longer matches runtime symbol ${symbolIndex}: expected ${expectedSignature}, got ${resolvedSignature ?? 'missing'}.`
    )
  }

  console.log(`O12 runtime symbol ${symbolIndex}: ${expectedSignature} -> MIDI ${expectedMidi}`)
}
