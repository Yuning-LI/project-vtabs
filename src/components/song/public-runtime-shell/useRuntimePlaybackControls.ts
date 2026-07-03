'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { sendGaEvent } from '@/lib/analytics/ga'
import {
  PUBLIC_RUNTIME_PLAYBACK_ACTION_MESSAGE,
  PUBLIC_RUNTIME_PLAYBACK_CLOSE_PANEL_MESSAGE,
  PUBLIC_RUNTIME_PLAYBACK_NOTE_SELECTION_MESSAGE,
  PUBLIC_RUNTIME_PLAYBACK_OPEN_MESSAGE,
  PUBLIC_RUNTIME_PLAYBACK_PANEL_STATUS_MESSAGE,
  PUBLIC_RUNTIME_PLAYBACK_SETTING_MESSAGE,
  PUBLIC_RUNTIME_PLAYBACK_STATUS_MESSAGE,
  PUBLIC_RUNTIME_PLAYBACK_STOP_MESSAGE
} from '@/lib/runtime-core/bridge/publicRuntimeMessageTypes'
import type { PublicRuntimeHostCommandMessage } from '@/lib/runtime-core/bridge/publicRuntimeMessageTypes'
import {
  getBrowserDocument,
  getBrowserWindow
} from '@/lib/runtime-core/client/browserEnvironment'
import {
  subscribeToPublicRuntimeHostMessages,
  type PublicRuntimeHostController
} from '../PublicRuntimeHostController'
import type { SongPageFunctionZoneActionControl } from '../SongPageFunctionZone'
import type { PlaybackSelectedNote } from './usePublicRuntimePlayback'

type PlaybackUiStatus = 'idle' | 'loading' | 'playing' | 'paused'
export type RuntimePlaybackShellAction = 'start' | 'pause' | 'resume' | 'restart' | 'from-note'
export type RuntimePlaybackShellSettings = {
  chords: 'auto' | 'on' | 'off'
  countIn: 'on' | 'off'
  drums: 'on' | 'off'
  followNote: 'on' | 'off'
  highlightNote: 'on' | 'off'
  loop: 'on' | 'off'
  melody: 'on' | 'off'
  playbackMetronome: 'on' | 'off'
  tempo: string
  transpose: string
}

const PLAYBACK_TEMPO_LABELS: Record<number, string> = {
  40: 'Grave',
  46: 'Largo',
  56: 'Adagio',
  60: 'Larghetto',
  66: 'Andante',
  69: 'Andantino',
  72: 'Andante',
  88: 'Moderato',
  108: 'Allegretto',
  132: 'Allegro',
  160: 'Vivace',
  184: 'Presto',
  208: 'Prestissimo'
}

export const PLAYBACK_TEMPO_OPTIONS = Array.from({ length: 281 }, (_, index) => {
  const bpm = index + 20
  const tempoLabel = PLAYBACK_TEMPO_LABELS[bpm]
  return {
    value: String(bpm),
    label: tempoLabel ? `${bpm} ${tempoLabel}` : String(bpm)
  }
})

export const PLAYBACK_TRANSPOSE_OPTIONS = Array.from({ length: 25 }, (_, index) => {
  const semitones = 12 - index
  return {
    value: String(semitones),
    label:
      semitones === 0
        ? 'Off'
        : `${semitones > 0 ? '+' : ''}${semitones} semitone${Math.abs(semitones) === 1 ? '' : 's'}`
  }
})

const DEFAULT_PLAYBACK_SETTINGS: RuntimePlaybackShellSettings = {
  chords: 'off',
  countIn: 'off',
  drums: 'off',
  followNote: 'on',
  highlightNote: 'on',
  loop: 'off',
  melody: 'on',
  playbackMetronome: 'on',
  tempo: '72',
  transpose: '0'
}

const PLAYBACK_PAUSE_STATUS_LOCK_MS = 4000

type UseRuntimePlaybackControlsInput = {
  songId: string
  activeInstrumentId: string
  noteLabelMode: string
  defaultBpm?: string | number | null
  isPlaybackFeatureEnabled: boolean
  setIsPlaybackFeatureEnabled: (enabled: boolean) => void
  playbackStatus: PlaybackUiStatus
  setPlaybackStatus: (status: PlaybackUiStatus) => void
  isPlaybackPanelOpen: boolean
  setIsPlaybackPanelOpen: (isOpen: boolean) => void
  playbackSelectedNote: PlaybackSelectedNote | null
  setPlaybackSelectedNote: (note: PlaybackSelectedNote | null) => void
  playbackLoadingProgress: number
  pendingPlaybackOpenRef: React.MutableRefObject<boolean>
  playbackActivationPendingRef: React.MutableRefObject<boolean>
  pendingPlaybackCommandTimeoutRef: React.MutableRefObject<number | null>
  runtimeHostControllerRef: React.MutableRefObject<PublicRuntimeHostController | null>
  dispatchRuntimeCommand: (message: PublicRuntimeHostCommandMessage) => boolean
  resolvePlaybackActivationGuard: () => void
  startPlaybackActivationGuard: () => void
  recordRuntimeHostMonitorEvent: (
    type: 'playback_open',
    details?: Record<string, string | number | boolean | null>
  ) => void
}

export function useRuntimePlaybackControls({
  songId,
  activeInstrumentId,
  noteLabelMode,
  defaultBpm,
  isPlaybackFeatureEnabled,
  setIsPlaybackFeatureEnabled,
  playbackStatus,
  setPlaybackStatus,
  isPlaybackPanelOpen,
  setIsPlaybackPanelOpen,
  playbackSelectedNote,
  setPlaybackSelectedNote,
  playbackLoadingProgress,
  pendingPlaybackOpenRef,
  playbackActivationPendingRef,
  pendingPlaybackCommandTimeoutRef,
  runtimeHostControllerRef,
  dispatchRuntimeCommand,
  resolvePlaybackActivationGuard,
  startPlaybackActivationGuard,
  recordRuntimeHostMonitorEvent
}: UseRuntimePlaybackControlsInput) {
  const normalizedDefaultBpm = normalizePlaybackBpm(defaultBpm)
  const playbackPauseStatusLockUntilRef = useRef(0)
  const [playbackSettings, setPlaybackSettings] = useState<RuntimePlaybackShellSettings>(
    {
      ...DEFAULT_PLAYBACK_SETTINGS,
      tempo: normalizedDefaultBpm
    }
  )

  useEffect(() => {
    setPlaybackSettings(currentSettings => ({
      ...currentSettings,
      tempo: normalizedDefaultBpm
    }))
  }, [normalizedDefaultBpm])

  useEffect(
    () =>
      subscribeToPublicRuntimeHostMessages(songId, data => {
        if (data.type === PUBLIC_RUNTIME_PLAYBACK_PANEL_STATUS_MESSAGE) {
          if (data.isOpen) {
            resolvePlaybackActivationGuard()
            setIsPlaybackPanelOpen(true)
          }
          return
        }

        if (data.type === PUBLIC_RUNTIME_PLAYBACK_NOTE_SELECTION_MESSAGE) {
          if (data.canPlayFromNote && data.selectedNote) {
            setPlaybackSelectedNote(data.selectedNote)
          } else {
            setPlaybackSelectedNote(null)
          }
          return
        }

        if (data.type !== PUBLIC_RUNTIME_PLAYBACK_STATUS_MESSAGE) {
          return
        }

        if (data.status === 'idle' || data.status === 'loading' || data.status === 'playing') {
          if (
            (pendingPlaybackOpenRef.current || playbackActivationPendingRef.current) &&
            data.status === 'idle'
          ) {
            return
          }
          const isPauseStatusLocked = Date.now() < playbackPauseStatusLockUntilRef.current
          if (
            isPauseStatusLocked &&
            (data.status === 'idle' || data.status === 'playing')
          ) {
            setPlaybackStatus('paused')
            return
          }
          if (
            data.status === 'idle' &&
            (isPauseStatusLocked || playbackStatus === 'paused')
          ) {
            setPlaybackStatus('paused')
            return
          }
          if (data.status === 'loading' || data.status === 'playing') {
            playbackPauseStatusLockUntilRef.current = 0
            resolvePlaybackActivationGuard()
          }
          setPlaybackStatus(data.status)
        }
      }),
    [
      pendingPlaybackOpenRef,
      playbackActivationPendingRef,
      playbackStatus,
      resolvePlaybackActivationGuard,
      setIsPlaybackPanelOpen,
      setPlaybackSelectedNote,
      setPlaybackStatus,
      songId
    ]
  )

  const postPlaybackCommandMessage = useCallback(
    (
      action: 'open' | 'stop' | 'close' | 'settings' | RuntimePlaybackShellAction,
      settings?: RuntimePlaybackShellSettings
    ) => {
      if (!getBrowserWindow()) {
        return false
      }

      let message: PublicRuntimeHostCommandMessage
      if (action === 'settings') {
        if (!settings) {
          return false
        }
        message = {
          type: PUBLIC_RUNTIME_PLAYBACK_SETTING_MESSAGE,
          songId,
          settings
        }
      } else {
        message = {
          type:
            action === 'stop'
              ? PUBLIC_RUNTIME_PLAYBACK_STOP_MESSAGE
              : action === 'close'
                ? PUBLIC_RUNTIME_PLAYBACK_CLOSE_PANEL_MESSAGE
                : action === 'open'
                  ? PUBLIC_RUNTIME_PLAYBACK_OPEN_MESSAGE
                  : PUBLIC_RUNTIME_PLAYBACK_ACTION_MESSAGE,
          songId,
          ...(action !== 'open' && action !== 'stop' && action !== 'close'
            ? { action }
            : {})
        } as PublicRuntimeHostCommandMessage
      }
      return dispatchRuntimeCommand(message)
    },
    [dispatchRuntimeCommand, songId]
  )

  const syncPlaybackSettings = useCallback(
    (settings: RuntimePlaybackShellSettings) => postPlaybackCommandMessage('settings', settings),
    [postPlaybackCommandMessage]
  )

  const updatePlaybackSettings = useCallback(
    (nextSettings: Partial<RuntimePlaybackShellSettings>) => {
      setPlaybackSettings(currentSettings => {
        const mergedSettings = {
          ...currentSettings,
          ...nextSettings
        }
        syncPlaybackSettings(mergedSettings)
        return mergedSettings
      })
    },
    [syncPlaybackSettings]
  )

  const handlePlaybackPanelAction = useCallback(
    (action: RuntimePlaybackShellAction) => {
      pendingPlaybackOpenRef.current = false
      syncPlaybackSettings(playbackSettings)
      if (action === 'pause') {
        playbackPauseStatusLockUntilRef.current = Date.now() + PLAYBACK_PAUSE_STATUS_LOCK_MS
        if (postPlaybackCommandMessage(action)) {
          resolvePlaybackActivationGuard()
          setPlaybackStatus('paused')
        } else {
          playbackPauseStatusLockUntilRef.current = 0
        }
        return
      }

      playbackPauseStatusLockUntilRef.current = 0
      startPlaybackActivationGuard()
      setPlaybackStatus('loading')
      if (postPlaybackCommandMessage(action)) {
        setIsPlaybackPanelOpen(true)
      }
    },
    [
      pendingPlaybackOpenRef,
      postPlaybackCommandMessage,
      playbackSettings,
      resolvePlaybackActivationGuard,
      setIsPlaybackPanelOpen,
      setPlaybackStatus,
      syncPlaybackSettings,
      startPlaybackActivationGuard
    ]
  )

  const handlePlaybackPanelClose = useCallback(() => {
    postPlaybackCommandMessage('close')
    setIsPlaybackPanelOpen(false)
  }, [postPlaybackCommandMessage, setIsPlaybackPanelOpen])

  const handleRuntimeReadyPlaybackCommand = useCallback(() => {
    const runtimeWindow = getBrowserWindow()
    if (
      !runtimeWindow ||
      !pendingPlaybackOpenRef.current ||
      !isPlaybackFeatureEnabled
    ) {
      return
    }

    if (pendingPlaybackCommandTimeoutRef.current !== null) {
      runtimeWindow.clearTimeout(pendingPlaybackCommandTimeoutRef.current)
    }

    pendingPlaybackCommandTimeoutRef.current = runtimeWindow.setTimeout(() => {
      pendingPlaybackCommandTimeoutRef.current = null
      syncPlaybackSettings(playbackSettings)
      if (postPlaybackCommandMessage('open')) {
        pendingPlaybackOpenRef.current = false
      }
    }, 80)
  }, [
    isPlaybackFeatureEnabled,
    pendingPlaybackCommandTimeoutRef,
    pendingPlaybackOpenRef,
    playbackSettings,
    postPlaybackCommandMessage,
    syncPlaybackSettings
  ])

  useEffect(() => {
    const runtimeDocument = getBrowserDocument()
    if (
      !runtimeDocument ||
      (playbackStatus === 'idle' && !isPlaybackPanelOpen && !pendingPlaybackOpenRef.current)
    ) {
      return
    }

    function handleRuntimePlaybackCloseClick(event: MouseEvent) {
      const target = event.target
      if (!(target instanceof Element)) {
        return
      }

      if (!target.closest('.vtabs-public-playback-close')) {
        return
      }

      if (!runtimeHostControllerRef.current?.containsEventTarget(target)) {
        return
      }

      event.preventDefault()
      event.stopPropagation()
      postPlaybackCommandMessage('close')
    }

    runtimeDocument.addEventListener('click', handleRuntimePlaybackCloseClick, true)
    return () => {
      runtimeDocument.removeEventListener('click', handleRuntimePlaybackCloseClick, true)
    }
  }, [
    isPlaybackPanelOpen,
    playbackStatus,
    postPlaybackCommandMessage,
    pendingPlaybackOpenRef,
    runtimeHostControllerRef
  ])

  const handlePlaybackAction = useCallback(() => {
    if (isPlaybackPanelOpen) {
      pendingPlaybackOpenRef.current = false
      postPlaybackCommandMessage('close')
      setIsPlaybackPanelOpen(false)
      return
    }

    if (playbackStatus === 'loading') {
      return
    }

    if (playbackStatus === 'playing' || playbackStatus === 'paused') {
      setIsPlaybackPanelOpen(true)
      postPlaybackCommandMessage('open')
      return
    }

    pendingPlaybackOpenRef.current = true
    setIsPlaybackPanelOpen(true)
    if (!isPlaybackFeatureEnabled) {
      setPlaybackStatus('loading')
    }
    sendGaEvent('song_playback_open', {
      song_slug: songId,
      instrument_id: activeInstrumentId,
      note_label_mode: noteLabelMode
    })
    recordRuntimeHostMonitorEvent('playback_open', {
      instrumentId: activeInstrumentId,
      noteLabelMode
    })

    if (!isPlaybackFeatureEnabled) {
      setIsPlaybackFeatureEnabled(true)
    }

    syncPlaybackSettings(playbackSettings)
    if (postPlaybackCommandMessage('open')) {
      pendingPlaybackOpenRef.current = false
    }
  }, [
    activeInstrumentId,
    isPlaybackFeatureEnabled,
    isPlaybackPanelOpen,
    noteLabelMode,
    playbackSettings,
    playbackStatus,
    pendingPlaybackOpenRef,
    postPlaybackCommandMessage,
    recordRuntimeHostMonitorEvent,
    resolvePlaybackActivationGuard,
    setIsPlaybackFeatureEnabled,
    setIsPlaybackPanelOpen,
    setPlaybackStatus,
    songId,
    syncPlaybackSettings
  ])

  const playbackLoadingPercent = Math.max(
    0,
    Math.min(100, Math.round(playbackLoadingProgress))
  )

  const actions: SongPageFunctionZoneActionControl[] = [
    {
      id: 'listen',
      label:
        isPlaybackPanelOpen
          ? 'Close'
          : playbackStatus === 'loading'
          ? `Loading ${playbackLoadingPercent}%`
          : playbackStatus === 'paused'
            ? 'Playback'
            : playbackStatus === 'playing'
              ? 'Playback'
              : 'Listen',
      ariaLabel:
        isPlaybackPanelOpen
          ? 'Close playback controls'
          : playbackStatus === 'loading'
          ? `Audio playback is loading, ${playbackLoadingPercent} percent`
          : playbackStatus === 'paused'
            ? 'Open playback controls'
            : playbackStatus === 'playing'
              ? 'Open playback controls'
              : 'Open audio playback controls',
      icon:
        isPlaybackPanelOpen
          ? 'close'
          : playbackStatus === 'loading'
          ? 'loading'
          : 'play',
      disabled: playbackStatus === 'loading' && !isPlaybackPanelOpen,
      onClick: handlePlaybackAction
    }
  ]

  return {
    actions,
    handlePlaybackPanelAction,
    handlePlaybackPanelClose,
    handleRuntimeReadyPlaybackCommand,
    playbackSettings,
    playbackSelectedNote,
    playbackTempoOptions: PLAYBACK_TEMPO_OPTIONS,
    playbackTransposeOptions: PLAYBACK_TRANSPOSE_OPTIONS,
    updatePlaybackSettings
  }
}

function normalizePlaybackBpm(value: string | number | null | undefined) {
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return DEFAULT_PLAYBACK_SETTINGS.tempo
  }
  const rounded = Math.max(20, Math.min(300, Math.round(parsed)))
  return String(rounded)
}
