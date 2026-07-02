'use client'

export type RuntimeControlOwner = 'shell' | 'runtime-command' | 'runtime-package'

export type RuntimePackageQueryParam =
  | 'runtime_text_mode'
  | 'runtime_visual_theme'
  | 'show_note_range'
  | 'public_feature'
  | 'runtime_asset_profile'

export type RuntimePackagePublicFeature = 'playback' | 'metronome'

export const SHELL_OWNED_RUNTIME_CONTROLS = [
  'more-tools',
  'playback-panel',
  'playback-settings',
  'metronome-panel'
] as const

export const RUNTIME_COMMAND_CONTROLS = [
  'instrument',
  'fingering_index',
  'note_label_mode',
  'show_graph',
  'show_lyric',
  'show_measure_num',
  'measure_layout',
  'sheet_scale'
] as const

export const RUNTIME_PACKAGE_QUERY_PARAMS = [
  'runtime_text_mode',
  'runtime_visual_theme',
  'show_note_range',
  'public_feature',
  'runtime_asset_profile'
] as const satisfies readonly RuntimePackageQueryParam[]

const RUNTIME_PACKAGE_QUERY_PARAM_SET = new Set<string>(RUNTIME_PACKAGE_QUERY_PARAMS)

export function isRuntimePackageQueryParam(
  param: string
): param is RuntimePackageQueryParam {
  return RUNTIME_PACKAGE_QUERY_PARAM_SET.has(param)
}

export function getRuntimeControlOwner(controlId: string): RuntimeControlOwner | null {
  if ((SHELL_OWNED_RUNTIME_CONTROLS as readonly string[]).includes(controlId)) {
    return 'shell'
  }

  if ((RUNTIME_COMMAND_CONTROLS as readonly string[]).includes(controlId)) {
    return 'runtime-command'
  }

  if (isRuntimePackageQueryParam(controlId)) {
    return 'runtime-package'
  }

  return null
}

export type RuntimePackageQueryInput = {
  publicFeatures?: readonly RuntimePackagePublicFeature[]
  runtimeVisualTheme?: 'classic' | 'off' | null
  showNoteRange?: 'on' | 'off' | null
  textMode: 'english'
}

export function buildRuntimePackageQueryString({
  publicFeatures = [],
  runtimeVisualTheme,
  showNoteRange,
  textMode
}: RuntimePackageQueryInput) {
  const params = new URLSearchParams()

  appendRuntimePackageQueryParam(params, 'runtime_text_mode', textMode)
  appendRuntimePackageQueryParam(
    params,
    'runtime_visual_theme',
    runtimeVisualTheme ?? 'classic'
  )

  if (showNoteRange) {
    appendRuntimePackageQueryParam(params, 'show_note_range', showNoteRange)
  }

  for (const feature of publicFeatures) {
    appendRuntimePackageQueryParam(params, 'public_feature', feature)
  }

  return params.toString()
}

function appendRuntimePackageQueryParam(
  params: URLSearchParams,
  param: RuntimePackageQueryParam,
  value: string
) {
  if (!isRuntimePackageQueryParam(param)) {
    return
  }

  if (param === 'public_feature') {
    params.append(param, value)
    return
  }

  params.set(param, value)
}
