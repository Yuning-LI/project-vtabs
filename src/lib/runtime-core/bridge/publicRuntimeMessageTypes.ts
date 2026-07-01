export const PUBLIC_RUNTIME_PLAYBACK_OPEN_MESSAGE = 'vtabs-runtime-playback-open'
export const PUBLIC_RUNTIME_PLAYBACK_STOP_MESSAGE = 'vtabs-runtime-playback-stop'
export const PUBLIC_RUNTIME_PLAYBACK_CLOSE_PANEL_MESSAGE = 'vtabs-runtime-playback-close-panel'
export const PUBLIC_RUNTIME_PLAYBACK_ACTION_MESSAGE = 'vtabs-runtime-playback-action'
export const PUBLIC_RUNTIME_PLAYBACK_SETTING_MESSAGE = 'vtabs-runtime-playback-setting'
export const PUBLIC_RUNTIME_PLAYBACK_STATUS_MESSAGE = 'vtabs-runtime-playback-status'
export const PUBLIC_RUNTIME_PLAYBACK_PANEL_STATUS_MESSAGE = 'vtabs-runtime-playback-panel-status'
export const PUBLIC_RUNTIME_PLAYBACK_NOTE_SELECTION_MESSAGE =
  'vtabs-runtime-playback-note-selection'
export const PUBLIC_RUNTIME_METRONOME_CONTROL_MESSAGE = 'vtabs-runtime-metronome-control'
export const PUBLIC_RUNTIME_METRONOME_STATUS_MESSAGE = 'vtabs-runtime-metronome-status'
export const PUBLIC_RUNTIME_SIZE_MESSAGE = 'vtabs-runtime-size'
export const PUBLIC_RUNTIME_READY_MESSAGE = 'vtabs-runtime-ready'
export const PUBLIC_RUNTIME_REDRAW_MESSAGE = 'vtabs-runtime-redraw'
export const PUBLIC_RUNTIME_DISPLAY_SETTING_MESSAGE = 'vtabs-runtime-display-setting'

export const PUBLIC_RUNTIME_CONTAINER_COMMAND_EVENT = 'vtabs-runtime-container-command'
export const PUBLIC_RUNTIME_HOST_MESSAGE_EVENT = 'vtabs-runtime-host-message'

export const PUBLIC_RUNTIME_HOST_COMMAND_MESSAGES = [
  PUBLIC_RUNTIME_PLAYBACK_OPEN_MESSAGE,
  PUBLIC_RUNTIME_PLAYBACK_STOP_MESSAGE,
  PUBLIC_RUNTIME_PLAYBACK_CLOSE_PANEL_MESSAGE,
  PUBLIC_RUNTIME_PLAYBACK_ACTION_MESSAGE,
  PUBLIC_RUNTIME_PLAYBACK_SETTING_MESSAGE,
  PUBLIC_RUNTIME_METRONOME_CONTROL_MESSAGE,
  PUBLIC_RUNTIME_REDRAW_MESSAGE,
  PUBLIC_RUNTIME_DISPLAY_SETTING_MESSAGE
] as const

export const PUBLIC_RUNTIME_HOST_EVENT_MESSAGES = [
  PUBLIC_RUNTIME_READY_MESSAGE,
  PUBLIC_RUNTIME_SIZE_MESSAGE,
  PUBLIC_RUNTIME_PLAYBACK_STATUS_MESSAGE,
  PUBLIC_RUNTIME_PLAYBACK_PANEL_STATUS_MESSAGE,
  PUBLIC_RUNTIME_PLAYBACK_NOTE_SELECTION_MESSAGE,
  PUBLIC_RUNTIME_METRONOME_STATUS_MESSAGE
] as const

export type PublicRuntimePlaybackStatus = 'idle' | 'loading' | 'playing'

export type PublicRuntimeHostCommandType = (typeof PUBLIC_RUNTIME_HOST_COMMAND_MESSAGES)[number]
export type PublicRuntimeHostEventType = (typeof PUBLIC_RUNTIME_HOST_EVENT_MESSAGES)[number]

export type PublicRuntimeDisplaySettingMessage = {
  type: typeof PUBLIC_RUNTIME_DISPLAY_SETTING_MESSAGE
  songId: string
  settings: {
    instrument?: string | null
    fingering?: string | null
    fingeringIndex?: string | number | null
    letterTrackScale?: Array<{
      accidental: number
      letter: string
      octave: number
    }> | null
    measureLayout?: string | null
    noteLabelMode?: string | null
    sheetScale?: string | number | null
    showGraph?: string | null
    showLyric?: string | null
    showMeasureNum?: string | null
  }
}

export type PublicRuntimeMetronomeControlMessage = {
  type: typeof PUBLIC_RUNTIME_METRONOME_CONTROL_MESSAGE
  songId: string
  action: 'start' | 'stop' | 'toggle' | 'sync'
  bpm?: string | number | null
  timeSignature?: string | null
}

export type PublicRuntimeSimpleHostCommandMessage = {
  type: Exclude<
    PublicRuntimeHostCommandType,
    | typeof PUBLIC_RUNTIME_DISPLAY_SETTING_MESSAGE
    | typeof PUBLIC_RUNTIME_METRONOME_CONTROL_MESSAGE
    | typeof PUBLIC_RUNTIME_PLAYBACK_ACTION_MESSAGE
    | typeof PUBLIC_RUNTIME_PLAYBACK_SETTING_MESSAGE
  >
  songId: string
}

export type PublicRuntimePlaybackActionMessage = {
  type: typeof PUBLIC_RUNTIME_PLAYBACK_ACTION_MESSAGE
  songId: string
  action: 'start' | 'pause' | 'restart' | 'resume' | 'from-note'
}

export type PublicRuntimePlaybackSettingMessage = {
  type: typeof PUBLIC_RUNTIME_PLAYBACK_SETTING_MESSAGE
  songId: string
  settings: {
    chords?: 'auto' | 'on' | 'off'
    countIn?: 'on' | 'off'
    drums?: 'on' | 'off'
    followNote?: 'on' | 'off'
    highlightNote?: 'on' | 'off'
    loop?: 'on' | 'off'
    melody?: 'on' | 'off'
    playbackMetronome?: 'on' | 'off'
    tempo?: string | number | null
    transpose?: string | number | null
  }
}

export type PublicRuntimeHostCommandMessage =
  | PublicRuntimeSimpleHostCommandMessage
  | PublicRuntimeDisplaySettingMessage
  | PublicRuntimeMetronomeControlMessage
  | PublicRuntimePlaybackActionMessage
  | PublicRuntimePlaybackSettingMessage

export type PublicRuntimeReadyMessage = {
  type: typeof PUBLIC_RUNTIME_READY_MESSAGE
  songId: string
}

export type PublicRuntimeSizeMessage = {
  type: typeof PUBLIC_RUNTIME_SIZE_MESSAGE
  songId: string
  height: number
}

export type PublicRuntimePlaybackStatusMessage = {
  type: typeof PUBLIC_RUNTIME_PLAYBACK_STATUS_MESSAGE
  songId: string
  status: PublicRuntimePlaybackStatus
}

export type PublicRuntimePlaybackPanelStatusMessage = {
  type: typeof PUBLIC_RUNTIME_PLAYBACK_PANEL_STATUS_MESSAGE
  songId: string
  isOpen: boolean
  canPlayFromNote?: boolean
  selectedNote?: {
    line: number
    column: number
  } | null
}

export type PublicRuntimePlaybackNoteSelectionMessage = {
  type: typeof PUBLIC_RUNTIME_PLAYBACK_NOTE_SELECTION_MESSAGE
  songId: string
  canPlayFromNote: boolean
  selectedNote: {
    line: number
    column: number
  } | null
}

export type PublicRuntimeMetronomeStatusMessage = {
  type: typeof PUBLIC_RUNTIME_METRONOME_STATUS_MESSAGE
  songId: string
  isRunning: boolean
  beat: string | null
  bpm: string | null
  timeSignature: string | null
}

export type PublicRuntimeHostEventMessage =
  | PublicRuntimeReadyMessage
  | PublicRuntimeSizeMessage
  | PublicRuntimePlaybackStatusMessage
  | PublicRuntimePlaybackPanelStatusMessage
  | PublicRuntimePlaybackNoteSelectionMessage
  | PublicRuntimeMetronomeStatusMessage

export type PublicRuntimeHostMessage =
  | PublicRuntimeHostCommandMessage
  | PublicRuntimeHostEventMessage

export function isPublicRuntimeHostCommandType(
  value: unknown
): value is PublicRuntimeHostCommandType {
  return (
    typeof value === 'string' &&
    PUBLIC_RUNTIME_HOST_COMMAND_MESSAGES.includes(value as PublicRuntimeHostCommandType)
  )
}

export function isPublicRuntimeHostEventType(
  value: unknown
): value is PublicRuntimeHostEventType {
  return (
    typeof value === 'string' &&
    PUBLIC_RUNTIME_HOST_EVENT_MESSAGES.includes(value as PublicRuntimeHostEventType)
  )
}

export function isPublicRuntimeHostMessage(value: unknown): value is PublicRuntimeHostMessage {
  if (!value || typeof value !== 'object') {
    return false
  }

  const candidate = value as { type?: unknown; songId?: unknown }
  return (
    typeof candidate.songId === 'string' &&
    (isPublicRuntimeHostCommandType(candidate.type) || isPublicRuntimeHostEventType(candidate.type))
  )
}
