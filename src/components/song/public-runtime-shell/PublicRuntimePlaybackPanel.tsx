'use client'

import { Pause, Play, RotateCcw, StepForward, X } from 'lucide-react'
import type { PlaybackSelectedNote, PlaybackUiStatus } from './usePublicRuntimePlayback'
import type {
  RuntimePlaybackShellAction,
  RuntimePlaybackShellSettings
} from './useRuntimePlaybackControls'

type PublicRuntimePlaybackPanelProps = {
  isVisible: boolean
  status: PlaybackUiStatus
  loadingProgress: number
  showLoadingProgress: boolean
  selectedNote: PlaybackSelectedNote | null
  settings: RuntimePlaybackShellSettings
  tempoOptions: ReadonlyArray<{
    value: string
    label: string
  }>
  transposeOptions: ReadonlyArray<{
    value: string
    label: string
  }>
  onSettingsChange: (settings: Partial<RuntimePlaybackShellSettings>) => void
  onAction: (action: RuntimePlaybackShellAction) => void
  onClose: () => void
}

export function PublicRuntimePlaybackPanel({
  isVisible,
  status,
  loadingProgress,
  showLoadingProgress,
  selectedNote,
  settings,
  tempoOptions,
  transposeOptions,
  onSettingsChange,
  onAction,
  onClose
}: PublicRuntimePlaybackPanelProps) {
  if (!isVisible) {
    return null
  }

  const loadingPercent = Math.max(0, Math.min(100, Math.round(loadingProgress)))
  const statusText =
    status === 'playing'
      ? 'Playing'
      : status === 'loading'
        ? `Loading ${loadingPercent}%`
        : status === 'paused'
          ? 'Paused'
          : 'Ready'
  const primaryAction =
    status === 'playing'
      ? {
          action: 'pause' as const,
          label: 'Pause',
          icon: <Pause aria-hidden="true" />
        }
      : status === 'paused'
        ? {
            action: 'resume' as const,
            label: 'Continue',
            icon: <StepForward aria-hidden="true" />
          }
        : {
            action: 'start' as const,
            label: 'Start',
            icon: <Play aria-hidden="true" />
          }
  const selectedNoteText = selectedNote
    ? `Line ${selectedNote.line}, column ${selectedNote.column}`
    : 'Tap a note in the score first, then start playback from that note.'
  const shouldShowRestart = status === 'playing' || status === 'paused'
  const updateBinarySetting = (
    key:
      | 'countIn'
      | 'loop'
      | 'melody'
      | 'chords'
      | 'drums'
      | 'playbackMetronome'
      | 'followNote'
      | 'highlightNote',
    isOn: boolean
  ) => {
    switch (key) {
      case 'countIn':
        onSettingsChange({ countIn: isOn ? 'on' : 'off' })
        return
      case 'loop':
        onSettingsChange({ loop: isOn ? 'on' : 'off' })
        return
      case 'melody':
        onSettingsChange({ melody: isOn ? 'on' : 'off' })
        return
      case 'chords':
        onSettingsChange({ chords: isOn ? 'on' : 'off' })
        return
      case 'drums':
        onSettingsChange({ drums: isOn ? 'on' : 'off' })
        return
      case 'playbackMetronome':
        onSettingsChange({ playbackMetronome: isOn ? 'on' : 'off' })
        return
      case 'followNote':
        onSettingsChange({ followNote: isOn ? 'on' : 'off' })
        return
      case 'highlightNote':
        onSettingsChange({ highlightNote: isOn ? 'on' : 'off' })
        return
    }
  }
  const binarySettings = [
    {
      key: 'countIn' as const,
      label: 'Count-in',
      isOn: settings.countIn === 'on'
    },
    {
      key: 'loop' as const,
      label: 'Loop',
      isOn: settings.loop === 'on'
    },
    {
      key: 'melody' as const,
      label: 'Melody',
      isOn: settings.melody === 'on'
    },
    {
      key: 'chords' as const,
      label: 'Chords',
      isOn: settings.chords === 'on'
    },
    {
      key: 'drums' as const,
      label: 'Drums',
      isOn: settings.drums === 'on'
    },
    {
      key: 'playbackMetronome' as const,
      label: 'Metronome',
      isOn: settings.playbackMetronome === 'on'
    },
    {
      key: 'followNote' as const,
      label: 'Follow note',
      isOn: settings.followNote === 'on'
    },
    {
      key: 'highlightNote' as const,
      label: 'Highlight',
      isOn: settings.highlightNote === 'on'
    }
  ]

  return (
    <section
      className="public-runtime-playback-panel"
      aria-label="Playback controls"
      data-public-runtime-shell-playback="true"
    >
      <div className="public-runtime-playback-header">
        <div className="public-runtime-playback-title">
          <Play className="public-runtime-playback-title-icon" aria-hidden="true" />
          <div>
            <h2>Playback</h2>
            <p aria-live="polite">{statusText}</p>
          </div>
        </div>
        <div className="public-runtime-playback-header-actions">
          <button
            type="button"
            className="public-runtime-playback-header-action public-runtime-playback-header-action-primary"
            onClick={() => onAction(primaryAction.action)}
            disabled={status === 'loading'}
          >
            {primaryAction.icon}
            <span>{primaryAction.label}</span>
          </button>
          {shouldShowRestart ? (
            <button
              type="button"
              className="public-runtime-playback-header-action"
              onClick={() => onAction('restart')}
            >
              <RotateCcw aria-hidden="true" />
              <span>Restart</span>
            </button>
          ) : null}
          <div className="public-runtime-playback-from-note-group">
            <button
              type="button"
              className="public-runtime-playback-header-action public-runtime-playback-from-note-action"
              onClick={() => onAction('from-note')}
              disabled={status === 'loading' || !selectedNote}
              title={selectedNote ? undefined : 'Tap a note in the score first'}
            >
              <StepForward aria-hidden="true" />
              <span>Start from selected note</span>
            </button>
            {selectedNote ? (
              <span className="public-runtime-playback-selected-note-chip">
                {selectedNoteText}
              </span>
            ) : (
              <span className="public-runtime-playback-from-note-hint">
                {selectedNoteText}
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          className="public-runtime-playback-close"
          aria-label="Close playback controls"
          onClick={onClose}
        >
          <X aria-hidden="true" />
        </button>
      </div>

      {showLoadingProgress ? (
        <div
          className="public-runtime-playback-progress"
          aria-label={`Playback loading ${loadingPercent} percent`}
        >
          <span style={{ width: `${loadingPercent}%` }} />
        </div>
      ) : null}

      <div className="public-runtime-playback-settings-grid">
        <label className="public-runtime-playback-field public-runtime-playback-setting-tile public-runtime-playback-tempo-tile">
          <span>Tempo</span>
          <select
            value={settings.tempo}
            onChange={event => onSettingsChange({ tempo: event.target.value })}
          >
            {tempoOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="public-runtime-playback-field public-runtime-playback-setting-tile public-runtime-playback-transpose-tile">
          <span>Transpose</span>
          <select
            value={settings.transpose}
            onChange={event => onSettingsChange({ transpose: event.target.value })}
          >
            {transposeOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        {binarySettings.map(setting => (
          <PlaybackToggle
            key={setting.key}
            label={setting.label}
            isOn={setting.isOn}
            onToggle={() => updateBinarySetting(setting.key, !setting.isOn)}
          />
        ))}
      </div>
    </section>
  )
}

function PlaybackToggle({
  label,
  isOn,
  onToggle
}: {
  label: string
  isOn: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      className={
        isOn
          ? 'public-runtime-playback-toggle public-runtime-playback-toggle-on page-function-zone-switch-active'
          : 'public-runtime-playback-toggle'
      }
      aria-label={`${label}: ${isOn ? 'On' : 'Off'}`}
      aria-pressed={isOn}
      onClick={onToggle}
    >
      <span className="public-runtime-playback-toggle-label">{label}</span>
      <span className="page-function-zone-switch-track" aria-hidden="true">
        <span className="page-function-zone-switch-state page-function-zone-switch-state-off">
          Off
        </span>
        <span className="page-function-zone-switch-state page-function-zone-switch-state-on">
          On
        </span>
        <span className="page-function-zone-switch-thumb" />
      </span>
    </button>
  )
}
