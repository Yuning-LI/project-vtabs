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
    ? `Selected note: line ${selectedNote.line}, column ${selectedNote.column}`
    : 'Tap a note in the score first, then start playback from that note.'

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

      <div className="public-runtime-playback-settings">
        <label className="public-runtime-playback-field">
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

        <label className="public-runtime-playback-field">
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

        <label className="public-runtime-playback-field">
          <span>Count-in</span>
          <select
            value={settings.countIn}
            onChange={event =>
              onSettingsChange({ countIn: event.target.value === 'on' ? 'on' : 'off' })
            }
          >
            <option value="off">Off</option>
            <option value="on">On</option>
          </select>
        </label>

        <label className="public-runtime-playback-field">
          <span>Loop</span>
          <select
            value={settings.loop}
            onChange={event =>
              onSettingsChange({ loop: event.target.value === 'on' ? 'on' : 'off' })
            }
          >
            <option value="off">Off</option>
            <option value="on">On</option>
          </select>
        </label>

        <label className="public-runtime-playback-field">
          <span>Melody</span>
          <select
            value={settings.melody}
            onChange={event =>
              onSettingsChange({ melody: event.target.value === 'on' ? 'on' : 'off' })
            }
          >
            <option value="on">On</option>
            <option value="off">Off</option>
          </select>
        </label>

        <label className="public-runtime-playback-field">
          <span>Chords</span>
          <select
            value={settings.chords}
            onChange={event => {
              const value = event.target.value
              onSettingsChange({
                chords: value === 'on' || value === 'off' ? value : 'auto'
              })
            }}
          >
            <option value="auto">Auto</option>
            <option value="on">On</option>
            <option value="off">Off</option>
          </select>
        </label>

        <label className="public-runtime-playback-field">
          <span>Drums</span>
          <select
            value={settings.drums}
            onChange={event =>
              onSettingsChange({ drums: event.target.value === 'on' ? 'on' : 'off' })
            }
          >
            <option value="off">Off</option>
            <option value="on">On</option>
          </select>
        </label>

        <label className="public-runtime-playback-field">
          <span>Metronome</span>
          <select
            value={settings.playbackMetronome}
            onChange={event =>
              onSettingsChange({
                playbackMetronome: event.target.value === 'on' ? 'on' : 'off'
              })
            }
          >
            <option value="on">On</option>
            <option value="off">Off</option>
          </select>
        </label>

        <label className="public-runtime-playback-field">
          <span>Follow note</span>
          <select
            value={settings.followNote}
            onChange={event =>
              onSettingsChange({ followNote: event.target.value === 'on' ? 'on' : 'off' })
            }
          >
            <option value="on">On</option>
            <option value="off">Off</option>
          </select>
        </label>

        <label className="public-runtime-playback-field">
          <span>Highlight</span>
          <select
            value={settings.highlightNote}
            onChange={event =>
              onSettingsChange({ highlightNote: event.target.value === 'on' ? 'on' : 'off' })
            }
          >
            <option value="on">On</option>
            <option value="off">Off</option>
          </select>
        </label>
      </div>

      <div className="public-runtime-playback-actions">
        <button
          type="button"
          className="public-runtime-playback-primary"
          onClick={() => onAction(primaryAction.action)}
          disabled={status === 'loading'}
        >
          {primaryAction.icon}
          <span>{primaryAction.label}</span>
        </button>
        <button
          type="button"
          onClick={() => onAction('restart')}
          disabled={status === 'loading'}
        >
          <RotateCcw aria-hidden="true" />
          <span>Restart</span>
        </button>
        <button
          type="button"
          onClick={() => onAction('from-note')}
          disabled={status === 'loading' || !selectedNote}
          title={selectedNote ? undefined : 'Tap a note in the score first'}
        >
          <StepForward aria-hidden="true" />
          <span>Start from selected note</span>
        </button>
      </div>
      <p className="public-runtime-playback-note-hint">{selectedNoteText}</p>
    </section>
  )
}
