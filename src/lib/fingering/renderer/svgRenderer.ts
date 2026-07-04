import type {
  FingeringControlState,
  FingeringState,
  FingeringVisualSpec
} from '../types.ts'

export type RenderFingeringSvgOptions = {
  idPrefix?: string
  title?: string
  desc?: string
  className?: string
  includeXmlns?: boolean
}

export function renderFingeringSvg(input: {
  state: FingeringState
  visualSpec: FingeringVisualSpec
  options?: RenderFingeringSvgOptions
}) {
  const options = input.options ?? {}
  const idPrefix = sanitizeSvgId(options.idPrefix ?? `vtabs-fingering-${input.visualSpec.id}-${input.state.pitchMidi}`)
  const titleId = `${idPrefix}-title`
  const descId = `${idPrefix}-desc`
  const title = options.title ?? `${input.state.label} fingering`
  const desc = options.desc ?? `Fingering diagram for ${input.state.label}.`
  const attrs = [
    ['viewBox', input.visualSpec.viewBox],
    ['role', 'img'],
    ['aria-labelledby', `${titleId} ${descId}`],
    ['focusable', 'false'],
    options.includeXmlns === false ? null : ['xmlns', 'http://www.w3.org/2000/svg'],
    options.className ? ['class', options.className] : null
  ]
    .filter((item): item is [string, string] => Boolean(item))
    .map(([name, value]) => `${name}="${escapeSvgAttribute(value)}"`)
    .join(' ')

  return `<svg ${attrs}>${renderFingeringSvgContent({
    state: input.state,
    visualSpec: input.visualSpec,
    idPrefix,
    titleId,
    title,
    descId,
    desc
  })}</svg>`
}

export function renderFingeringSymbol(input: {
  symbolId: string
  state: FingeringState
  visualSpec: FingeringVisualSpec
  options?: Pick<RenderFingeringSvgOptions, 'idPrefix'>
}) {
  const idPrefix = sanitizeSvgId(input.options?.idPrefix ?? `${input.symbolId}-${input.state.pitchMidi}`)

  return [
    `<symbol id="${escapeSvgAttribute(input.symbolId)}" viewBox="${escapeSvgAttribute(input.visualSpec.viewBox)}">`,
    renderFingeringSvgContent({
      state: input.state,
      visualSpec: input.visualSpec,
      idPrefix
    }),
    '</symbol>'
  ].join('')
}

export function renderFingeringSvgContent(input: {
  state: FingeringState
  visualSpec: FingeringVisualSpec
  idPrefix: string
  titleId?: string
  title?: string
  descId?: string
  desc?: string
}) {
  const gradientId = `${input.idPrefix}-body-gradient`
  const title = input.titleId && input.title
    ? `<title id="${escapeSvgAttribute(input.titleId)}">${escapeSvgText(input.title)}</title>`
    : ''
  const desc = input.descId && input.desc
    ? `<desc id="${escapeSvgAttribute(input.descId)}">${escapeSvgText(input.desc)}</desc>`
    : ''
  const body = renderBody(input.visualSpec, gradientId)
  const decorations = (input.visualSpec.decorations ?? [])
    .map(renderDecoration)
    .join('')
  const holes = input.visualSpec.holeOrder
    .map(holeId => renderControl({
      id: holeId,
      visualSpec: input.visualSpec,
      state: input.state.controls[holeId] ?? 'unused'
    }))
    .join('')
  const markers = (input.state.markers ?? [])
    .map(markerId => renderMarker(markerId, input.visualSpec))
    .join('')
  const content = `${body}${decorations}${holes}${markers}`
  const wrapped = input.visualSpec.visualTransform
    ? `<g transform="${escapeSvgAttribute(input.visualSpec.visualTransform)}">${content}</g>`
    : content

  return `${title}${desc}${renderGradient(input.visualSpec, gradientId)}${wrapped}`
}

function renderGradient(visualSpec: FingeringVisualSpec, gradientId: string) {
  const gradient = visualSpec.gradient
  const stops = gradient.stops
    .map(stop => `<stop offset="${escapeSvgAttribute(stop.offset)}" stop-color="${escapeSvgAttribute(stop.color)}" />`)
    .join('')

  return [
    '<defs>',
    `<radialGradient id="${escapeSvgAttribute(gradientId)}" cx="${escapeSvgAttribute(gradient.cx)}" cy="${escapeSvgAttribute(gradient.cy)}" r="${escapeSvgAttribute(gradient.r)}" fx="${escapeSvgAttribute(gradient.fx)}" fy="${escapeSvgAttribute(gradient.fy)}">`,
    stops,
    '</radialGradient>',
    '</defs>'
  ].join('')
}

function renderBody(visualSpec: FingeringVisualSpec, gradientId: string) {
  return [
    `<path d="${escapeSvgAttribute(visualSpec.bodyPath)}"`,
    `fill="url(#${escapeSvgAttribute(gradientId)})"`,
    `stroke="${escapeSvgAttribute(visualSpec.bodyStroke)}"`,
    `stroke-width="${visualSpec.bodyStrokeWidth ?? 1}"`,
    'stroke-linecap="round"',
    'stroke-linejoin="round"',
    '/>'
  ].join(' ')
}

function renderDecoration(decoration: NonNullable<FingeringVisualSpec['decorations']>[number]) {
  const common = [
    `fill="${escapeSvgAttribute(decoration.fill)}"`,
    `stroke="${escapeSvgAttribute(decoration.stroke)}"`,
    `stroke-width="${decoration.strokeWidth}"`,
    `stroke-linecap="${escapeSvgAttribute(decoration.strokeLineCap ?? 'round')}"`,
    `stroke-linejoin="${escapeSvgAttribute(decoration.strokeLineJoin ?? 'round')}"`
  ].join(' ')

  if (decoration.kind === 'ellipse') {
    return `<ellipse cx="${decoration.cx}" cy="${decoration.cy}" rx="${decoration.rx}" ry="${decoration.ry}" ${common} />`
  }

  return `<path d="${escapeSvgAttribute(decoration.path)}" ${common} />`
}

function renderControl(input: {
  id: string
  visualSpec: FingeringVisualSpec
  state: FingeringControlState
}) {
  if (input.state === 'unused') {
    return ''
  }

  const hole = input.visualSpec.holes[input.id]
  if (!hole) {
    return ''
  }

  if (input.state === 'half') {
    return renderHalfControl(input.id, hole, input.visualSpec)
  }

  const style = input.state === 'closed' || input.state === 'vent'
    ? input.visualSpec.closedHole
    : input.visualSpec.openHole

  return `<circle data-fingering-control="${escapeSvgAttribute(input.id)}" data-fingering-state="${escapeSvgAttribute(input.state)}" cx="${hole.cx}" cy="${hole.cy}" r="${hole.r}" fill="${escapeSvgAttribute(style.fill)}" stroke="${escapeSvgAttribute(style.stroke)}" stroke-width="${style.strokeWidth}" />`
}

function renderHalfControl(
  id: string,
  hole: { cx: number; cy: number; r: number },
  visualSpec: FingeringVisualSpec
) {
  const open = visualSpec.openHole
  const closed = visualSpec.closedHole
  const openSide = visualSpec.halfHole?.openSide

  if (openSide === 'left' || openSide === 'right') {
    const halfOpen = renderHalfPath(hole, openSide)

    return [
      `<g data-fingering-control="${escapeSvgAttribute(id)}" data-fingering-state="half">`,
      `<circle cx="${hole.cx}" cy="${hole.cy}" r="${hole.r}" fill="${escapeSvgAttribute(closed.fill)}" stroke="${escapeSvgAttribute(closed.stroke)}" stroke-width="${closed.strokeWidth}" />`,
      `<path d="${escapeSvgAttribute(halfOpen)}" fill="${escapeSvgAttribute(open.fill)}" stroke="${escapeSvgAttribute(open.stroke)}" stroke-width="${open.strokeWidth}" stroke-linecap="round" />`,
      '</g>'
    ].join('')
  }

  const halfClosed = renderHalfPath(hole, 'left')

  return [
    `<g data-fingering-control="${escapeSvgAttribute(id)}" data-fingering-state="half">`,
    `<circle cx="${hole.cx}" cy="${hole.cy}" r="${hole.r}" fill="${escapeSvgAttribute(open.fill)}" stroke="${escapeSvgAttribute(open.stroke)}" stroke-width="${open.strokeWidth}" />`,
    `<path d="${escapeSvgAttribute(halfClosed)}" fill="${escapeSvgAttribute(closed.fill)}" stroke="none" />`,
    `<circle cx="${hole.cx}" cy="${hole.cy}" r="${hole.r}" fill="none" stroke="${escapeSvgAttribute(open.stroke)}" stroke-width="${open.strokeWidth}" />`,
    '</g>'
  ].join('')
}

function renderHalfPath(
  hole: { cx: number; cy: number; r: number },
  side: 'left' | 'right'
) {
  const sweepFlag = side === 'left' ? 0 : 1
  return [
    `M ${hole.cx} ${hole.cy - hole.r}`,
    `A ${hole.r} ${hole.r} 0 0 ${sweepFlag} ${hole.cx} ${hole.cy + hole.r}`,
    `L ${hole.cx} ${hole.cy}`,
    'Z'
  ].join(' ')
}

function renderMarker(markerId: string, visualSpec: FingeringVisualSpec) {
  const marker = visualSpec.markers?.[markerId]
  if (!marker) {
    return ''
  }

  return `<path data-fingering-marker="${escapeSvgAttribute(markerId)}" d="${escapeSvgAttribute(marker.path)}" fill="${escapeSvgAttribute(marker.fill)}" stroke="${escapeSvgAttribute(marker.stroke)}" stroke-width="${marker.strokeWidth}" stroke-linejoin="round" />`
}

function sanitizeSvgId(value: string) {
  return value.replace(/[^A-Za-z0-9_-]+/g, '-')
}

function escapeSvgAttribute(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function escapeSvgText(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}
