'use client'

import { Pause, Play, RotateCcw, StepForward, X } from 'lucide-react'
import type { PlaybackUiStatus } from './usePublicRuntimePlayback'
import type { RuntimePlaybackShellAction } from './useRuntimePlaybackControls'

type PublicRuntimePlaybackPanelProps = {
  isVisible: boolean
  status: PlaybackUiStatus
  loadingProgress: number
  onAction: (action: RuntimePlaybackShellAction) => void
  onStop: () => void
  onClose: () => void
}

export function PublicRuntimePlaybackPanel({
  isVisible,
  status,
  loadingProgress,
  onAction,
  onStop,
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
        : 'Ready'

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

      {status === 'loading' ? (
        <div
          className="public-runtime-playback-progress"
          aria-label={`Playback loading ${loadingPercent} percent`}
        >
          <span style={{ width: `${loadingPercent}%` }} />
        </div>
      ) : null}

      <div className="public-runtime-playback-actions">
        <button
          type="button"
          className="public-runtime-playback-primary"
          onClick={() => onAction('start')}
          disabled={status === 'loading'}
        >
          <Play aria-hidden="true" />
          <span>Start</span>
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
          onClick={() => onAction('resume')}
          disabled={status === 'loading'}
        >
          <StepForward aria-hidden="true" />
          <span>Continue</span>
        </button>
        <button
          type="button"
          className="public-runtime-playback-stop"
          onClick={onStop}
          disabled={status !== 'playing'}
        >
          <Pause aria-hidden="true" />
          <span>Stop</span>
        </button>
      </div>
    </section>
  )
}
