'use client'

import { Activity, Pause, Play, X } from 'lucide-react'

type PublicRuntimeMetronomePanelProps = {
  isVisible: boolean
  bpm: string
  bpmOptions: ReadonlyArray<{
    value: string
    label: string
  }>
  timeSignature: string
  timeSignatureOptions: ReadonlyArray<{
    value: string
    label: string
  }>
  isRunning: boolean
  beat: string | null
  onBpmChange: (value: string) => void
  onTimeSignatureChange: (value: string) => void
  onToggle: () => void
  onClose: () => void
}

export function PublicRuntimeMetronomePanel({
  isVisible,
  bpm,
  bpmOptions,
  timeSignature,
  timeSignatureOptions,
  isRunning,
  beat,
  onBpmChange,
  onTimeSignatureChange,
  onToggle,
  onClose
}: PublicRuntimeMetronomePanelProps) {
  if (!isVisible) {
    return null
  }

  return (
    <section
      className="public-runtime-metronome-panel"
      aria-label="Metronome"
      data-public-runtime-shell-metronome="true"
    >
      <div className="public-runtime-metronome-header">
        <div className="public-runtime-metronome-title">
          <Activity className="public-runtime-metronome-title-icon" aria-hidden="true" />
          <div>
            <h2>Metronome</h2>
            <p aria-live="polite">
              {isRunning ? `Beat ${beat ?? '-'}` : 'Ready'}
            </p>
          </div>
        </div>
        <button
          type="button"
          className="public-runtime-metronome-close"
          aria-label="Close metronome"
          onClick={onClose}
        >
          <X aria-hidden="true" />
        </button>
      </div>

      <label className="public-runtime-metronome-field">
        <span>BPM</span>
        <select
          value={bpm}
          onChange={event => onBpmChange(event.target.value)}
        >
          {bpmOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className="public-runtime-metronome-field">
        <span>Time Signature</span>
        <select
          value={timeSignature}
          onChange={event => onTimeSignatureChange(event.target.value)}
        >
          {timeSignatureOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <button
        type="button"
        className={
          isRunning
            ? 'public-runtime-metronome-action public-runtime-metronome-action-stop'
            : 'public-runtime-metronome-action'
        }
        onClick={onToggle}
      >
        {isRunning ? (
          <Pause className="public-runtime-metronome-action-icon" aria-hidden="true" />
        ) : (
          <Play className="public-runtime-metronome-action-icon" aria-hidden="true" />
        )}
        <span>{isRunning ? 'Stop' : 'Start'}</span>
      </button>
    </section>
  )
}
