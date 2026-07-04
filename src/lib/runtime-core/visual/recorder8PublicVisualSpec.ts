export const PUBLIC_RECORDER8_FINGERING_VISUAL_SPEC = {
  viewBox: '67 0 70 200',
  bodyPath: 'M92,197L87,177L87,16L84,0L118,0L115,16L115,177L110,197Z',
  bodyStroke: '#17110c',
  bodyStrokeWidth: 2.15,
  openHole: {
    fill: '#ffffff',
    stroke: '#17110c',
    strokeWidth: 1.15
  },
  closedHole: {
    fill: '#1f1812',
    stroke: '#120d09',
    strokeWidth: 0.65
  },
  decorations: [
    {
      kind: 'path',
      path: 'M87,177 L115,177',
      fill: 'none',
      stroke: '#17110c',
      strokeWidth: 1.7,
      strokeLineCap: 'butt',
      strokeLineJoin: 'round'
    },
    {
      kind: 'path',
      path: 'M87,102.5 L115,102.5',
      fill: 'none',
      stroke: '#17110c',
      strokeWidth: 2,
      strokeLineCap: 'butt',
      strokeLineJoin: 'round'
    },
    {
      kind: 'path',
      path: 'M87,31 L115,31',
      fill: 'none',
      stroke: '#17110c',
      strokeWidth: 2,
      strokeLineCap: 'butt',
      strokeLineJoin: 'round'
    },
    {
      kind: 'ellipse',
      cx: 100.7,
      cy: 45,
      rx: 12.2,
      ry: 9.3,
      fill: 'none',
      stroke: '#17110c',
      strokeWidth: 1.15,
      strokeLineCap: 'round',
      strokeLineJoin: 'round'
    },
    {
      kind: 'ellipse',
      cx: 100.7,
      cy: 18,
      rx: 12.2,
      ry: 9.3,
      fill: 'none',
      stroke: '#17110c',
      strokeWidth: 1.15,
      strokeLineCap: 'round',
      strokeLineJoin: 'round'
    }
  ],
  gradient: {
    cx: '46%',
    cy: '32%',
    r: '82%',
    fx: '43%',
    fy: '25%',
    stops: [
      { offset: '0%', color: '#f4d28f' },
      { offset: '48%', color: '#d4a161' },
      { offset: '100%', color: '#9f682e' }
    ]
  },
  holeOrder: ['BACK', 'F1', 'F2', 'F3', 'F4', 'F5', 'L6', 'R6', 'L7', 'R7'],
  holes: {
    BACK: { cx: 126.4, cy: 165, r: 6.55 },
    F1: { cx: 100, cy: 165, r: 6.55 },
    F2: { cx: 100, cy: 140, r: 6.55 },
    F3: { cx: 100, cy: 115, r: 6.55 },
    F4: { cx: 100, cy: 90, r: 6.55 },
    F5: { cx: 100, cy: 70, r: 6.55 },
    L6: { cx: 95.2, cy: 45, r: 3.3 },
    R6: { cx: 106.2, cy: 45, r: 5.2 },
    L7: { cx: 95.2, cy: 18, r: 3.3 },
    R7: { cx: 106.2, cy: 18, r: 5.2 }
  },
  markers: {
    frontF2Half: {
      path: 'M100 133.45 A6.55 6.55 0 0 1 100 146.55',
      fill: 'none',
      stroke: '#17110c',
      strokeWidth: 1.2
    },
    backHalf: {
      path: 'M126.4 158.45 A6.55 6.55 0 0 1 126.4 171.55 L126.4 165 Z',
      fill: '#000000',
      stroke: 'none',
      strokeWidth: 0
    }
  }
} as const

export type PublicRecorder8HoleId = keyof typeof PUBLIC_RECORDER8_FINGERING_VISUAL_SPEC.holes
