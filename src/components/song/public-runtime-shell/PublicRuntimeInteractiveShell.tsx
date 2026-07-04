'use client'

import { useCallback, useEffect, useRef } from 'react'
import { sendGaEvent } from '@/lib/analytics/ga'
import type { SongPresentation } from '@/lib/songbook/presentation'
import type {
  PublicSongPageQueryState,
  PublicSongInstrument
} from '@/lib/songbook/publicInstruments'
import ContainerRuntimeHost from '../runtime-host/ContainerRuntimeHost'
import {
  type PublicRuntimeHostController
} from '../PublicRuntimeHostController'
import { PUBLIC_RUNTIME_API_BASE_PATH } from '@/lib/runtime-core/publicRuntimePaths'
import {
  getBrowserPerformanceNow,
  getBrowserWindow
} from '@/lib/runtime-core/client/browserEnvironment'
import { scheduleRuntimeSoundfontIdlePreload } from '@/lib/runtime-core/client/soundfontIdlePreload'
import {
  PUBLIC_RUNTIME_CONTAINER_HOST_SIGNAL,
  LEGACY_RUNTIME_IFRAME_SIGNAL,
  type PublicRuntimeHostMode,
  type PublicRuntimeHostModeSource
} from '@/lib/runtime-core/publicRuntimeHostMode'
import { PublicRuntimeStatus } from './PublicRuntimeStatus'
import {
  PUBLIC_RUNTIME_PLAYBACK_ACTION_MESSAGE,
  PUBLIC_RUNTIME_PLAYBACK_STOP_MESSAGE
} from '@/lib/runtime-core/bridge/publicRuntimeMessageTypes'
import { PublicRuntimeToolbar } from './PublicRuntimeToolbar'
import { usePublicRuntimePlaybackState } from './usePublicRuntimePlayback'
import { usePublicRuntimeQueryState } from './usePublicRuntimeQueryState'
import {
  useRuntimePackageRequest,
  type PublicRuntimeContainerPackagePayload
} from './useRuntimePackageRequest'
import { useRuntimeHostSession } from './useRuntimeHostSession'
import { useRuntimeDisplaySettings } from './useRuntimeDisplaySettings'
import { useRuntimeSettingNavigation } from './useRuntimeSettingNavigation'
import { useRuntimePlaybackControls } from './useRuntimePlaybackControls'
import { useRuntimeDisplaySettingCommands } from './useRuntimeDisplaySettingCommands'
import { useRuntimeShellCommandRouter } from './useRuntimeShellCommandRouter'
import { useRuntimeMetronomeControls } from './useRuntimeMetronomeControls'
import { PublicRuntimeMetronomePanel } from './PublicRuntimeMetronomePanel'
import { PublicRuntimePlaybackPanel } from './PublicRuntimePlaybackPanel'
import { RuntimeLoadingCard } from '../runtime-host/RuntimeLoadingCard'

declare global {
  interface Window {
    __PUBLIC_RUNTIME_HOST_MONITOR__?: PublicRuntimeHostMonitorEvent[]
  }
}

export type PublicRuntimeControlPayload = {
  instrumentFingerings?: Array<{
    instrument: string
    instrumentName?: string
    fingeringsList?: Array<
      Array<{
        fingering: string
        fingeringName?: string
        tonalityName?: string
      }>
    >
    fingeringSetList?: Array<
      Array<{
        fingering: string
        fingeringName?: string
        tonalityName?: string
      }>
    >
    graphList?: Array<{
      name?: string
      value?: string
    }>
  }>
  sheetScaleList?: number[]
}

export type PublicRuntimeHostDiagnostics = {
  rolloutEnabled?: boolean
  rolloutPercent?: number
  rolloutBucket?: number | null
  isBot?: boolean
  reason?: string
}

type PublicRuntimeHostMonitorEvent = {
  type:
    | 'host_decision'
    | 'runtime_package_fetch_start'
    | 'runtime_package_fetch_end'
    | 'runtime_ready'
    | 'playback_open'
    | 'window_error'
    | 'unhandled_rejection'
  songId: string
  hostMode: PublicRuntimeHostMode
  source: PublicRuntimeHostModeSource
  timestamp: number
  details?: Record<string, string | number | boolean | null>
}

type PlaybackUiStatus = 'idle' | 'loading' | 'playing' | 'paused'

type PublicRuntimeInteractiveShellProps = {
  songId: string
  supportedInstruments: PublicSongInstrument[]
  queryState: PublicSongPageQueryState
  presentationByInstrument: Partial<Record<PublicSongInstrument['id'], SongPresentation>>
  runtimeControlPayload: PublicRuntimeControlPayload
  runtimeDefaultInstrumentId: string | null
  runtimeDefaultFingeringIndex: string | number | null
  runtimeDefaultShowGraph: string | null
  runtimeDefaultMetronomeBpm?: string | number | null
  runtimeDefaultMetronomeTimeSignature?: string | null
  hasLyricToggle: boolean
  runtimeHostMode?: PublicRuntimeHostMode
  runtimeHostModeSource?: PublicRuntimeHostModeSource
  runtimeHostQueryFlag?: boolean
  runtimeHostDiagnostics?: PublicRuntimeHostDiagnostics
  containerRuntimePackage?: PublicRuntimeContainerPackagePayload | null
  seoSummary?: string | null
  pageBasePath?: string
  runtimeApiBasePath?: string
  backHref?: string
  backLabel?: string
  onRuntimeFrameReadyChange?: (ready: boolean) => void
}

export default function PublicRuntimeInteractiveShell({
  songId,
  supportedInstruments,
  queryState,
  presentationByInstrument,
  runtimeControlPayload,
  runtimeDefaultInstrumentId,
  runtimeDefaultFingeringIndex,
  runtimeDefaultShowGraph,
  runtimeDefaultMetronomeBpm,
  runtimeDefaultMetronomeTimeSignature,
  hasLyricToggle,
  runtimeHostMode = LEGACY_RUNTIME_IFRAME_SIGNAL,
  runtimeHostModeSource = 'default',
  runtimeHostQueryFlag = false,
  runtimeHostDiagnostics,
  containerRuntimePackage = null,
  seoSummary = null,
  pageBasePath = '/song',
  runtimeApiBasePath = PUBLIC_RUNTIME_API_BASE_PATH,
  backHref = '/',
  backLabel = 'Back to Song Library',
  onRuntimeFrameReadyChange
}: PublicRuntimeInteractiveShellProps) {
  const {
    currentQueryState,
    isBrowserQueryStateResolved,
    applyRuntimeQueryStateFromUrl
  } = usePublicRuntimeQueryState(queryState)
  const {
    isPlaybackFeatureEnabled,
    setIsPlaybackFeatureEnabled,
    playbackStatus,
    setPlaybackStatus,
    isPlaybackPanelOpen,
    setIsPlaybackPanelOpen,
    playbackSelectedNote,
    setPlaybackSelectedNote,
    playbackLoadingProgress,
    setPlaybackLoadingProgress,
    pendingPlaybackOpenRef,
    playbackLoadingIntervalRef,
    playbackLoadingStartTimeRef,
    playbackActivationPendingRef,
    clearPlaybackLoadingInterval,
    clearPlaybackActivationTimeout,
    startPlaybackActivationGuard,
    resolvePlaybackActivationGuard,
    resetPlaybackLoadingProgress,
    completePlaybackLoadingProgress
  } = usePublicRuntimePlaybackState()
  const runtimeHostControllerRef = useRef<PublicRuntimeHostController | null>(null)
  const trackedSongViewRef = useRef<string | null>(null)
  const previousSongRef = useRef<string | null>(null)
  const previousInstrumentRef = useRef<string | null>(null)
  const initialDisplayPackageQueryRef = useRef<string | null>(null)
  const runtimeHostMountedAtRef = useRef<number | null>(null)
  const runtimeReadyTrackedRef = useRef<string | null>(null)
  const pendingPlaybackCommandTimeoutRef = useRef<number | null>(null)
  const playbackLoadingFallbackTimeoutRef = useRef<number | null>(null)
  const runtimeReadyFallbackTimeoutRef = useRef<number | null>(null)
  const hasServerContainerRuntimePackage = Boolean(containerRuntimePackage)
  const shouldUseContainerRuntimeHost = true
  const activeRuntimeHostMode: PublicRuntimeHostMode = shouldUseContainerRuntimeHost
    ? PUBLIC_RUNTIME_CONTAINER_HOST_SIGNAL
    : runtimeHostMode
  const shouldEnablePlaybackRuntimeFeature = false
  const { dispatchRuntimeCommand } = useRuntimeShellCommandRouter({
    runtimeHostControllerRef,
    shouldUseContainerRuntimeHost
  })
  const recordRuntimeHostMonitorEvent = useCallback(
    (
      type: PublicRuntimeHostMonitorEvent['type'],
      details?: Record<string, string | number | boolean | null>
    ) => {
      const runtimeWindow = getBrowserWindow()
      if (!runtimeWindow) {
        return
      }

      const event: PublicRuntimeHostMonitorEvent = {
        type,
        songId,
        hostMode: activeRuntimeHostMode,
        source: runtimeHostModeSource,
        timestamp: Date.now(),
        details
      }
      runtimeWindow.__PUBLIC_RUNTIME_HOST_MONITOR__ = [
        ...(runtimeWindow.__PUBLIC_RUNTIME_HOST_MONITOR__ ?? []).slice(-49),
        event
      ]
      sendGaEvent('public_runtime_host_monitor', {
        signal_type: type,
        song_slug: songId,
        runtime_host_mode: activeRuntimeHostMode,
        runtime_host_source: runtimeHostModeSource,
        rollout_enabled: runtimeHostDiagnostics?.rolloutEnabled ?? false,
        rollout_percent: runtimeHostDiagnostics?.rolloutPercent ?? 0,
        rollout_bucket: runtimeHostDiagnostics?.rolloutBucket ?? null,
        is_bot: runtimeHostDiagnostics?.isBot ?? false
      })
    },
    [activeRuntimeHostMode, runtimeHostDiagnostics, runtimeHostModeSource, songId]
  )
  const recordRuntimePackageFetchEvent = useCallback(
    (type: 'runtime_package_fetch_start' | 'runtime_package_fetch_end', details?: Record<string, string | number | boolean | null>) => {
      recordRuntimeHostMonitorEvent(type, details)
    },
    [recordRuntimeHostMonitorEvent]
  )
  const display = useRuntimeDisplaySettings({
    songId,
    supportedInstruments,
    queryState: currentQueryState,
    runtimeControlPayload,
    runtimeDefaultInstrumentId,
    runtimeDefaultFingeringIndex,
    runtimeDefaultShowGraph,
    hasLyricToggle,
    activeRuntimeHostMode,
    runtimeApiBasePath,
    shouldEnablePlaybackRuntimeFeature,
    pageBasePath
  })
  const {
    activeInstrument,
    normalizedQueryState,
    noteLabelMode,
    runtimeQueryString,
    pageHref,
    selects,
    toggles
  } = display
  if (isBrowserQueryStateResolved && initialDisplayPackageQueryRef.current === null) {
    initialDisplayPackageQueryRef.current = buildInitialDisplayPackageQueryString({
      fingering: display.activeFingeringRuntimeState.fingering,
      fingeringIndex: display.activeFingeringRuntimeState.fingeringIndex,
      instrument: activeInstrument.id,
      measureLayout: display.controlConfig.activeMeasureLayout,
      noteLabelMode,
      sheetScale: display.controlConfig.activeSheetScale,
      showGraph: normalizedQueryState.showGraph ?? display.controlConfig.activeGraphValue,
      showLyric: hasLyricToggle ? normalizedQueryState.showLyric ?? 'on' : null,
      showMeasureNum: normalizedQueryState.showMeasureNum ?? 'off'
    })
  }
  const runtimePackageQueryString = appendRuntimeQueryString(
    runtimeQueryString,
    initialDisplayPackageQueryRef.current
  )
  const runtimeHostSessionKey = `${activeRuntimeHostMode}:${runtimeApiBasePath}:${songId}:${runtimePackageQueryString}`
  const seo =
    presentationByInstrument[activeInstrument.id] ??
    presentationByInstrument['o12'] ??
    Object.values(presentationByInstrument)[0] ?? {
      title: songId,
      aliases: [],
      metaTitle: null,
      subtitle: null,
      familyLabel: 'Melody Page',
      difficultyLabel: 'Unknown',
      keyLabel: '',
      meterLabel: '',
      tempoLabel: '',
      overview: '',
      background: '',
      practiceNotes: '',
      includes: [],
      faqs: [],
      metaDescription: ''
    }
  const title = seo.title
  const subtitle = seo.subtitle
  const {
    runtimePackageRequest,
    activeContainerRuntimePackage,
    isRuntimePackageLoading
  } = useRuntimePackageRequest({
    songId,
    runtimeApiBasePath,
    runtimeQueryString: runtimePackageQueryString,
    shouldUseContainerRuntimeHost: shouldUseContainerRuntimeHost && isBrowserQueryStateResolved,
    hasServerContainerRuntimePackage: Boolean(containerRuntimePackage),
    initialActivePackage: containerRuntimePackage,
    recordRuntimePackageFetchEvent
  })
  const loadingId = `public-runtime-${songId}-loading`
  const isMetronomeEnabled = normalizedQueryState.practiceTool === 'metronome'
  const shouldMonitorRuntimeGlobalErrors =
    runtimeHostQueryFlag ||
    Boolean(runtimeHostDiagnostics?.rolloutEnabled) ||
    process.env.NODE_ENV !== 'production'
  const { navigateWithinSongPage } = useRuntimeSettingNavigation({
    songId,
    pageBasePath,
    activeInstrumentId: activeInstrument.id,
    noteLabelMode,
    runtimeQueryString,
    applyRuntimeQueryStateFromUrl
  })
  const { applyRuntimeDisplaySettings } = useRuntimeDisplaySettingCommands({
    songId,
    instrument: activeInstrument.id,
    fingering: display.activeFingeringRuntimeState.fingering,
    fingeringIndex: display.activeFingeringRuntimeState.fingeringIndex,
    letterTrackScale: display.activeFingeringRuntimeState.letterTrackScale,
    measureLayout: display.controlConfig.activeMeasureLayout,
    noteLabelMode,
    sheetScale: display.controlConfig.activeSheetScale,
    showGraph: normalizedQueryState.showGraph ?? display.controlConfig.activeGraphValue,
    showLyric: hasLyricToggle ? normalizedQueryState.showLyric ?? 'on' : null,
    showMeasureNum: normalizedQueryState.showMeasureNum ?? 'off',
    enabled: Boolean(activeContainerRuntimePackage),
    dispatchRuntimeCommand
  })
  const metronome = useRuntimeMetronomeControls({
    defaultBpm: runtimeDefaultMetronomeBpm,
    defaultTimeSignature: runtimeDefaultMetronomeTimeSignature,
    isEnabled: isMetronomeEnabled
  })
  const handleMetronomeClose = useCallback(() => {
    metronome.stopMetronome()
    navigateWithinSongPage(
      pageHref({
        songId,
        ...normalizedQueryState,
        instrumentId: activeInstrument.id,
        noteLabelMode,
        practiceTool: null
      })
    )
  }, [
    activeInstrument.id,
    metronome,
    navigateWithinSongPage,
    normalizedQueryState,
    noteLabelMode,
    pageHref,
    songId
  ])

  useEffect(() => {
    setIsPlaybackPanelOpen(false)
  }, [runtimeHostSessionKey, setIsPlaybackPanelOpen])

  useEffect(() => {
    const controller = scheduleRuntimeSoundfontIdlePreload({
      enabled: isPlaybackFeatureEnabled
    })

    return () => {
      controller.cancel()
    }
  }, [isPlaybackFeatureEnabled, runtimeHostSessionKey])

  useEffect(() => {
    const runtimeWindow = getBrowserWindow()
    if (!runtimeWindow) {
      return
    }

    if (playbackStatus !== 'loading') {
      if (playbackLoadingFallbackTimeoutRef.current !== null) {
        runtimeWindow.clearTimeout(playbackLoadingFallbackTimeoutRef.current)
        playbackLoadingFallbackTimeoutRef.current = null
      }
      if (playbackStatus === 'playing') {
        completePlaybackLoadingProgress()
      } else {
        resetPlaybackLoadingProgress()
      }
      return
    }

    if (playbackLoadingStartTimeRef.current === null) {
      playbackLoadingStartTimeRef.current = getBrowserPerformanceNow()
      setPlaybackLoadingProgress(0)
    }

    if (playbackLoadingFallbackTimeoutRef.current === null) {
      playbackLoadingFallbackTimeoutRef.current = runtimeWindow.setTimeout(() => {
        playbackLoadingFallbackTimeoutRef.current = null
        pendingPlaybackOpenRef.current = false
        playbackActivationPendingRef.current = false
        dispatchRuntimeCommand({
          type: PUBLIC_RUNTIME_PLAYBACK_STOP_MESSAGE,
          songId
        })
        setPlaybackStatus('idle')
        resetPlaybackLoadingProgress()
      }, 12000)
    }

    if (playbackLoadingIntervalRef.current !== null) {
      return
    }

    const syntheticLoadingDurationMs = 5300

    playbackLoadingIntervalRef.current = runtimeWindow.setInterval(() => {
      const startedAt = playbackLoadingStartTimeRef.current ?? getBrowserPerformanceNow()
      setPlaybackLoadingProgress(current => {
        const elapsed = Math.max(0, getBrowserPerformanceNow() - startedAt)
        const ratio = Math.min(1, elapsed / syntheticLoadingDurationMs)
        const easedRatio = 1 - Math.pow(1 - ratio, 2.2)
        const next = Math.min(95, Math.round(easedRatio * 95))
        return next > current ? next : current
      })
    }, 180)

    return () => {
      clearPlaybackLoadingInterval()
      if (playbackLoadingFallbackTimeoutRef.current !== null) {
        runtimeWindow.clearTimeout(playbackLoadingFallbackTimeoutRef.current)
        playbackLoadingFallbackTimeoutRef.current = null
      }
    }
  }, [
    clearPlaybackLoadingInterval,
    completePlaybackLoadingProgress,
    pendingPlaybackOpenRef,
    playbackActivationPendingRef,
    dispatchRuntimeCommand,
    playbackLoadingIntervalRef,
    playbackLoadingStartTimeRef,
    playbackStatus,
    resetPlaybackLoadingProgress,
    setPlaybackLoadingProgress,
    setPlaybackStatus,
    songId
  ])

  useEffect(() => {
    if (trackedSongViewRef.current === songId) {
      return
    }

    trackedSongViewRef.current = songId
    sendGaEvent('song_page_view', {
      song_slug: songId,
      instrument_id: activeInstrument.id,
      note_label_mode: noteLabelMode,
      has_lyric_toggle: hasLyricToggle
    })
  }, [activeInstrument.id, hasLyricToggle, noteLabelMode, songId])

  useEffect(() => {
    if (previousSongRef.current !== songId) {
      previousSongRef.current = songId
      previousInstrumentRef.current = activeInstrument.id
      return
    }

    if (!previousInstrumentRef.current) {
      previousInstrumentRef.current = activeInstrument.id
      return
    }

    if (previousInstrumentRef.current !== activeInstrument.id) {
      sendGaEvent('instrument_switch', {
        song_slug: songId,
        from_instrument_id: previousInstrumentRef.current,
        to_instrument_id: activeInstrument.id,
        note_label_mode: noteLabelMode
      })
      previousInstrumentRef.current = activeInstrument.id
    }
  }, [activeInstrument.id, noteLabelMode, songId])

  const {
    actions,
    handlePlaybackPanelAction,
    handlePlaybackPanelClose,
    handleRuntimeReadyPlaybackCommand,
    playbackSettings,
    playbackTempoOptions,
    playbackTransposeOptions,
    updatePlaybackSettings
  } = useRuntimePlaybackControls({
    songId,
    activeInstrumentId: activeInstrument.id,
    noteLabelMode,
    defaultBpm: runtimeDefaultMetronomeBpm,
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
  })
  const handleRuntimeReady = useCallback(() => {
    handleRuntimeReadyPlaybackCommand()
    applyRuntimeDisplaySettings()
  }, [applyRuntimeDisplaySettings, handleRuntimeReadyPlaybackCommand])
  const handleRuntimeSettingNavigate = useCallback(
    (href: string) => {
      if (playbackStatus === 'playing') {
        dispatchRuntimeCommand({
          type: PUBLIC_RUNTIME_PLAYBACK_ACTION_MESSAGE,
          songId,
          action: 'pause'
        })
        setPlaybackStatus('idle')
      }

      if (playbackStatus === 'loading') {
        dispatchRuntimeCommand({
          type: PUBLIC_RUNTIME_PLAYBACK_STOP_MESSAGE,
          songId
        })
        setPlaybackStatus('idle')
        resetPlaybackLoadingProgress()
      }

      navigateWithinSongPage(href)
    },
    [
      dispatchRuntimeCommand,
      navigateWithinSongPage,
      playbackStatus,
      resetPlaybackLoadingProgress,
      setPlaybackStatus,
      songId
    ]
  )

  const {
    handleRuntimeFrameLoad,
    handleRuntimeHostControllerChange
  } = useRuntimeHostSession({
    songId,
    runtimeHostSessionKey,
    runtimeHostQueryFlag,
    runtimeHostDiagnostics,
    runtimeHostControllerRef,
    runtimeHostMountedAtRef,
    runtimeReadyTrackedRef,
    runtimeReadyFallbackTimeoutRef,
    shouldMonitorRuntimeGlobalErrors,
    recordRuntimeHostMonitorEvent,
    onRuntimeFrameReadyChange,
    onRuntimeReady: handleRuntimeReady
  })

  useEffect(
    () => () => {
      clearPlaybackLoadingInterval()
      clearPlaybackActivationTimeout()
      const runtimeWindow = getBrowserWindow()
      if (runtimeWindow && pendingPlaybackCommandTimeoutRef.current !== null) {
        runtimeWindow.clearTimeout(pendingPlaybackCommandTimeoutRef.current)
      }
      if (runtimeWindow && playbackLoadingFallbackTimeoutRef.current !== null) {
        runtimeWindow.clearTimeout(playbackLoadingFallbackTimeoutRef.current)
      }
      pendingPlaybackCommandTimeoutRef.current = null
      playbackLoadingFallbackTimeoutRef.current = null
    },
    [
      clearPlaybackActivationTimeout,
      clearPlaybackLoadingInterval
    ]
  )

  useEffect(
    () => () => {
      const runtimeWindow = getBrowserWindow()
      if (runtimeWindow && pendingPlaybackCommandTimeoutRef.current !== null) {
        runtimeWindow.clearTimeout(pendingPlaybackCommandTimeoutRef.current)
      }
      pendingPlaybackCommandTimeoutRef.current = null
    },
    [
      runtimeHostSessionKey
    ]
  )

  return (
    <>
      <PublicRuntimeToolbar
        backHref={backHref}
        backLabel={backLabel}
        title={title}
        subtitle={subtitle}
        seoSummary={seoSummary}
        selects={selects}
        toggles={toggles}
        actions={actions}
        onNavigate={handleRuntimeSettingNavigate}
        songId={songId}
        runtimeHostMode={runtimeHostMode}
        normalizedQueryState={normalizedQueryState}
        pageBasePath={pageBasePath}
        runtimeHostModeSource={runtimeHostModeSource}
        runtimeHostQueryFlag={runtimeHostQueryFlag}
      />

      <div className="mt-1 md:mt-0" data-public-runtime-host-mode={activeRuntimeHostMode}>
        <PublicRuntimeMetronomePanel
          isVisible={isMetronomeEnabled}
          bpm={metronome.bpm}
          bpmOptions={metronome.bpmOptions}
          timeSignature={metronome.timeSignature}
          timeSignatureOptions={metronome.timeSignatureOptions}
          isRunning={metronome.isRunning}
          beat={metronome.beat}
          onBpmChange={metronome.setBpm}
          onTimeSignatureChange={metronome.setTimeSignature}
          onToggle={metronome.toggleMetronome}
          onClose={handleMetronomeClose}
        />
        <PublicRuntimePlaybackPanel
          isVisible={isPlaybackPanelOpen}
          status={playbackStatus}
          loadingProgress={playbackLoadingProgress}
          showLoadingProgress={playbackStatus === 'loading'}
          selectedNote={playbackSelectedNote}
          settings={playbackSettings}
          tempoOptions={playbackTempoOptions}
          transposeOptions={playbackTransposeOptions}
          onSettingsChange={updatePlaybackSettings}
          onAction={handlePlaybackPanelAction}
          onClose={handlePlaybackPanelClose}
        />
        {activeContainerRuntimePackage ? (
          <ContainerRuntimeHost
            key={runtimeHostSessionKey}
            songId={songId}
            title={title}
            bodyHtml={activeContainerRuntimePackage.bodyHtml}
            styleAssets={activeContainerRuntimePackage.styles}
            scriptEntries={activeContainerRuntimePackage.scriptEntries}
            enableScriptLoader
            className="page-warm-panel relative overflow-hidden"
            loadingId={loadingId}
            initialHeight={320}
            showScriptDiagnostics={false}
            onHostControllerChange={handleRuntimeHostControllerChange}
            onRuntimeReady={handleRuntimeFrameLoad}
          />
        ) : shouldUseContainerRuntimeHost ? (
          <PublicRuntimePackageLoading
            isLoading={!isBrowserQueryStateResolved || isRuntimePackageLoading}
            errorMessage={runtimePackageRequest.errorMessage}
          />
        ) : (
          <PublicRuntimeStatus />
        )}
      </div>
    </>
  )
}

function PublicRuntimePackageLoading({
  isLoading,
  errorMessage
}: {
  isLoading: boolean
  errorMessage: string | null
}) {
  const isError = Boolean(errorMessage)

  return (
    <div
      className="page-warm-panel relative flex min-h-[320px] items-center justify-center overflow-hidden px-6 py-8 text-center"
      data-public-runtime-package-loading={isLoading ? 'true' : undefined}
      data-runtime-loading={!isError && isLoading ? 'true' : undefined}
      data-public-runtime-package-error={isError ? 'true' : undefined}
    >
      <RuntimeLoadingCard
        role={isError ? 'alert' : 'status'}
        title={isError ? 'Sheet failed to load.' : 'Loading sheet...'}
        description={errorMessage ?? 'Fingering chart is loading...'}
        ariaLive={isError ? 'assertive' : 'polite'}
      />
    </div>
  )
}

function appendRuntimeQueryString(baseQueryString: string, extraQueryString: string | null) {
  if (!extraQueryString) {
    return baseQueryString
  }

  const params = new URLSearchParams(baseQueryString)
  const extraParams = new URLSearchParams(extraQueryString)
  extraParams.forEach((value, key) => {
    params.set(key, value)
  })
  return params.toString()
}

function buildInitialDisplayPackageQueryString({
  fingering,
  fingeringIndex,
  instrument,
  measureLayout,
  noteLabelMode,
  sheetScale,
  showGraph,
  showLyric,
  showMeasureNum
}: {
  fingering: string | null
  fingeringIndex: string | number | null
  instrument: string
  measureLayout: string | null
  noteLabelMode: string
  sheetScale: string | number | null
  showGraph: string | null | undefined
  showLyric: string | null
  showMeasureNum: string | null
}) {
  const params = new URLSearchParams()
  appendInitialDisplayPackageParam(params, 'instrument', instrument)
  appendInitialDisplayPackageParam(params, 'fingering_index', fingeringIndex)
  appendInitialDisplayPackageParam(params, 'fingering', fingering)
  appendInitialDisplayPackageParam(params, 'note_label_mode', noteLabelMode)
  appendInitialDisplayPackageParam(params, 'show_graph', showGraph)
  appendInitialDisplayPackageParam(params, 'show_lyric', showLyric)
  appendInitialDisplayPackageParam(params, 'show_measure_num', showMeasureNum)
  appendInitialDisplayPackageParam(params, 'measure_layout', measureLayout)
  appendInitialDisplayPackageParam(params, 'sheet_scale', sheetScale)
  return params.toString()
}

function appendInitialDisplayPackageParam(
  params: URLSearchParams,
  key: string,
  value: string | number | null | undefined
) {
  if (value === null || value === undefined || value === '') {
    return
  }

  params.set(key, String(value))
}
