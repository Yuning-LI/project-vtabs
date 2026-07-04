export type O6FingeringState = (0 | 1)[]

export const O6_FINGERING_SYMBOL_DICT: Record<number, O6FingeringState> = {
  1: [1, 1, 1, 1, 1, 1],
  2: [1, 0, 1, 1, 1, 1],
  3: [1, 1, 1, 0, 1, 1],
  4: [1, 0, 1, 0, 1, 1],
  5: [0, 0, 1, 1, 1, 1],
  6: [0, 0, 1, 0, 1, 1],
  7: [0, 1, 0, 0, 1, 1],
  8: [0, 1, 1, 1, 1, 1],
  9: [0, 0, 0, 1, 1, 1],
  10: [0, 0, 0, 0, 1, 1],
  11: [0, 0, 0, 0, 1, 0],
  12: [0, 0, 0, 0, 0, 0],
  13: [0, 1, 0, 0, 1, 0],
  14: [0, 1, 1, 0, 1, 1],
  15: [0, 1, 0, 0, 0, 0]
}

export const O6_MIDI_TO_SYMBOL_INDEX: Record<number, number> = {
  71: 1,
  72: 1,
  73: 2,
  74: 2,
  75: 3,
  76: 3,
  77: 4,
  78: 8,
  79: 5,
  80: 14,
  81: 6,
  82: 9,
  83: 7,
  84: 10,
  85: 13,
  86: 11,
  87: 15,
  88: 12,
  89: 12
}

export const O6_MIDI_TO_NAME: Record<number, { letter: string; octave: number }> = {
  71: { letter: 'B', octave: 4 },
  72: { letter: 'C', octave: 5 },
  73: { letter: 'Db', octave: 5 },
  74: { letter: 'D', octave: 5 },
  75: { letter: 'Eb', octave: 5 },
  76: { letter: 'E', octave: 5 },
  77: { letter: 'F', octave: 5 },
  78: { letter: 'Gb', octave: 5 },
  79: { letter: 'G', octave: 5 },
  80: { letter: 'Ab', octave: 5 },
  81: { letter: 'A', octave: 5 },
  82: { letter: 'Bb', octave: 5 },
  83: { letter: 'B', octave: 5 },
  84: { letter: 'C', octave: 6 },
  85: { letter: 'Db', octave: 6 },
  86: { letter: 'D', octave: 6 },
  87: { letter: 'Eb', octave: 6 },
  88: { letter: 'E', octave: 6 },
  89: { letter: 'F', octave: 6 }
}
