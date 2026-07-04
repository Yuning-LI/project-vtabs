export const PUBLIC_O6_FINGERING_VISUAL_SPEC = {
  viewBox: '0 0 80 100',
  bodyPath:
    'M40,96c-8,0,-11,-1,-12,-8c-1,-5,-4,-7,-11,-10C6,72,3,57,3,41C3,20,15,6,32,2c4,-1,12,-1,16,0c17,4,29,18,29,39c0,16,-3,31,-14,37c-7,3,-10,5,-11,10c-1,7,-4,8,-12,8Z',
  bodyStroke: '#17110c',
  bodyStrokeWidth: 1.35,
  openHole: {
    fill: '#ffffff',
    stroke: '#17110c',
    strokeWidth: 1
  },
  closedHole: {
    fill: '#1f1812',
    stroke: '#1f1812',
    strokeWidth: 0.65
  },
  gradient: {
    cx: '44%',
    cy: '42%',
    r: '78%',
    fx: '42%',
    fy: '38%',
    stops: [
      { offset: '0%', color: '#f5d391' },
      { offset: '45%', color: '#d5a261' },
      { offset: '100%', color: '#a97030' }
    ]
  },
  holeOrder: ['L1', 'R1', 'L2', 'R2', 'LB', 'RB'],
  holes: {
    L1: { cx: 30, cy: 28, r: 7 },
    R1: { cx: 50, cy: 28, r: 7 },
    L2: { cx: 26, cy: 52, r: 8 },
    R2: { cx: 54, cy: 52, r: 8 },
    LB: { cx: 9, cy: 89, r: 8 },
    RB: { cx: 71, cy: 89, r: 8 }
  }
} as const

export type PublicO6HoleId = keyof typeof PUBLIC_O6_FINGERING_VISUAL_SPEC.holes
