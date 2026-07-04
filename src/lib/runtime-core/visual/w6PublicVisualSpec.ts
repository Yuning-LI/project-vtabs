export const PUBLIC_W6_FINGERING_VISUAL_SPEC = {
  viewBox: '82 7 36 180',
  bodyPath: 'M87,10H113V182H87Z',
  bodyStroke: '#17110c',
  bodyStrokeWidth: 1.65,
  openHole: {
    fill: '#ffffff',
    stroke: '#17110c',
    strokeWidth: 1.05
  },
  closedHole: {
    fill: '#1f1812',
    stroke: '#120d09',
    strokeWidth: 0.65
  },
  halfHole: {
    openSide: 'left'
  },
  gradient: {
    cx: '45%',
    cy: '35%',
    r: '82%',
    fx: '42%',
    fy: '28%',
    stops: [
      { offset: '0%', color: '#f4d28f' },
      { offset: '48%', color: '#d4a161' },
      { offset: '100%', color: '#9f682e' }
    ]
  },
  holeOrder: ['H1', 'H2', 'H3', 'H4', 'H5', 'H6'],
  holes: {
    H1: { cx: 100, cy: 35, r: 6.4 },
    H2: { cx: 100, cy: 57, r: 6.4 },
    H3: { cx: 100, cy: 79, r: 6.4 },
    H4: { cx: 100, cy: 109, r: 6.4 },
    H5: { cx: 100, cy: 131, r: 6.4 },
    H6: { cx: 100, cy: 153, r: 6.4 }
  },
  markers: {
    outerLeft: {
      path: 'M90 168 l5 10 l-10 0 z',
      fill: '#1f1812',
      stroke: '#17110c',
      strokeWidth: 0.85
    },
    innerLeft: {
      path: 'M95 168 l5 10 l-10 0 z',
      fill: '#1f1812',
      stroke: '#17110c',
      strokeWidth: 0.85
    },
    center: {
      path: 'M100 168 l5 10 l-10 0 z',
      fill: '#1f1812',
      stroke: '#17110c',
      strokeWidth: 0.85
    },
    innerRight: {
      path: 'M105 168 l5 10 l-10 0 z',
      fill: '#1f1812',
      stroke: '#17110c',
      strokeWidth: 0.85
    },
    outerRight: {
      path: 'M110 168 l5 10 l-10 0 z',
      fill: '#1f1812',
      stroke: '#17110c',
      strokeWidth: 0.85
    }
  }
} as const

export type PublicW6HoleId = keyof typeof PUBLIC_W6_FINGERING_VISUAL_SPEC.holes
