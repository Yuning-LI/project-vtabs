export type W6FingeringControlValue = 0 | 1 | 2

export type W6FingeringStateData = {
  controls: W6FingeringControlValue[]
  markers: string[]
}

export const W6_FINGERING_DICT: Record<number, W6FingeringStateData> = {
  72: { controls: [1, 1, 1, 1, 1, 1], markers: ['center'] },
  73: { controls: [2, 1, 1, 1, 1, 1], markers: ['center'] },
  74: { controls: [0, 1, 1, 1, 1, 1], markers: ['center'] },
  75: { controls: [0, 2, 1, 1, 1, 1], markers: ['center'] },
  76: { controls: [0, 0, 1, 1, 1, 1], markers: ['center'] },
  77: { controls: [0, 0, 0, 1, 1, 1], markers: ['center'] },
  78: { controls: [0, 0, 0, 2, 1, 1], markers: ['center'] },
  79: { controls: [0, 0, 0, 0, 1, 1], markers: ['center'] },
  80: { controls: [1, 1, 1, 1, 0, 1], markers: ['center'] },
  81: { controls: [0, 0, 0, 0, 0, 1], markers: ['center'] },
  82: { controls: [0, 0, 0, 1, 1, 0], markers: ['center'] },
  83: { controls: [0, 0, 0, 0, 0, 0], markers: ['center'] },
  84: { controls: [1, 1, 1, 1, 1, 0], markers: ['innerLeft', 'innerRight'] },
  85: { controls: [2, 1, 1, 1, 1, 1], markers: ['innerLeft', 'innerRight'] },
  86: { controls: [0, 1, 1, 1, 1, 1], markers: ['innerLeft', 'innerRight'] },
  87: { controls: [0, 2, 1, 1, 1, 1], markers: ['innerLeft', 'innerRight'] },
  88: { controls: [0, 0, 1, 1, 1, 1], markers: ['innerLeft', 'innerRight'] },
  89: { controls: [0, 0, 0, 1, 1, 1], markers: ['innerLeft', 'innerRight'] },
  90: { controls: [0, 1, 1, 0, 1, 1], markers: ['innerLeft', 'innerRight'] },
  91: { controls: [0, 0, 0, 0, 1, 1], markers: ['innerLeft', 'innerRight'] },
  92: { controls: [0, 0, 0, 1, 0, 1], markers: ['innerLeft', 'innerRight'] },
  93: { controls: [0, 0, 0, 0, 0, 1], markers: ['innerLeft', 'innerRight'] },
  94: { controls: [1, 1, 1, 0, 1, 0], markers: ['innerLeft', 'innerRight'] },
  95: { controls: [0, 0, 0, 0, 0, 0], markers: ['innerLeft', 'innerRight'] },
  96: { controls: [1, 1, 1, 1, 1, 0], markers: ['center', 'outerLeft', 'outerRight'] },
  97: { controls: [2, 1, 1, 1, 1, 1], markers: ['center', 'outerLeft', 'outerRight'] },
  98: { controls: [0, 1, 1, 1, 1, 1], markers: ['center', 'outerLeft', 'outerRight'] },
  99: { controls: [0, 2, 1, 1, 1, 1], markers: ['center', 'outerLeft', 'outerRight'] },
  100: { controls: [1, 0, 1, 1, 1, 1], markers: ['center', 'outerLeft', 'outerRight'] },
  101: { controls: [1, 0, 0, 1, 1, 1], markers: ['center', 'outerLeft', 'outerRight'] },
  102: { controls: [0, 1, 1, 0, 1, 1], markers: ['center', 'outerLeft', 'outerRight'] },
  103: { controls: [0, 1, 1, 1, 1, 0], markers: ['center', 'outerLeft', 'outerRight'] }
}
