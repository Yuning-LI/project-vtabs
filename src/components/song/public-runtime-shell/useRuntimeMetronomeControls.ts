'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getBrowserWindow } from '@/lib/runtime-core/client/browserEnvironment'

type UseRuntimeMetronomeControlsInput = {
  defaultBpm?: string | number | null
  defaultTimeSignature?: string | null
  isEnabled: boolean
}

type BrowserWindowWithAudio = Window & {
  AudioContext?: typeof AudioContext
  webkitAudioContext?: typeof AudioContext
}

const METRONOME_BPM_LABELS: Record<number, string> = {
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

const METRONOME_BPM_OPTIONS = Array.from({ length: 281 }, (_, index) => {
  const bpm = index + 20
  const tempoLabel = METRONOME_BPM_LABELS[bpm]
  return {
    value: String(bpm),
    label: tempoLabel ? `${bpm} ${tempoLabel}` : String(bpm)
  }
})

const METRONOME_TIME_SIGNATURE_OPTIONS = [
  { value: '2/4', label: '2/4' },
  { value: '3/4', label: '3/4' },
  { value: '4/4', label: '4/4' },
  { value: '6/8', label: '6/8' }
] as const

export function useRuntimeMetronomeControls({
  defaultBpm,
  defaultTimeSignature,
  isEnabled
}: UseRuntimeMetronomeControlsInput) {
  const normalizedDefaultBpm = normalizeBpm(defaultBpm)
  const normalizedDefaultTimeSignature = normalizeTimeSignature(defaultTimeSignature)
  const [bpm, setBpm] = useState<string>(normalizedDefaultBpm)
  const [timeSignature, setTimeSignature] = useState<string>(normalizedDefaultTimeSignature)
  const [isRunning, setIsRunning] = useState(false)
  const [beat, setBeat] = useState<string | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const intervalRef = useRef<number | null>(null)
  const beatRef = useRef(0)
  const bpmRef = useRef(bpm)
  const timeSignatureRef = useRef(timeSignature)

  useEffect(() => {
    bpmRef.current = bpm
  }, [bpm])

  useEffect(() => {
    timeSignatureRef.current = timeSignature
  }, [timeSignature])

  useEffect(() => {
    setBpm(normalizedDefaultBpm)
    setTimeSignature(normalizedDefaultTimeSignature)
    beatRef.current = 0
    setBeat(null)
  }, [normalizedDefaultBpm, normalizedDefaultTimeSignature])

  const clearMetronomeInterval = useCallback(() => {
    const runtimeWindow = getBrowserWindow()
    if (runtimeWindow && intervalRef.current !== null) {
      runtimeWindow.clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const ensureAudioContext = useCallback(() => {
    const runtimeWindow = getBrowserWindow() as BrowserWindowWithAudio | null
    if (!runtimeWindow) {
      return null
    }

    if (!audioContextRef.current) {
      const AudioContextConstructor =
        runtimeWindow.AudioContext ?? runtimeWindow.webkitAudioContext
      if (!AudioContextConstructor) {
        return null
      }
      audioContextRef.current = new AudioContextConstructor()
    }

    const audioContext = audioContextRef.current
    if (!audioContext) {
      return null
    }

    if (audioContext.state === 'suspended') {
      audioContext.resume().catch(() => {
        // Keep the visual metronome usable even if a browser blocks audio resume.
      })
    }

    return audioContext
  }, [])

  const playClick = useCallback((isAccent: boolean) => {
    const audioContext = audioContextRef.current
    if (!audioContext) {
      return
    }

    const now = audioContext.currentTime
    const gain = audioContext.createGain()
    const source = audioContext.createBufferSource()

    source.buffer = buildMetronomeClickBuffer({
      audioContext,
      frequency: isAccent ? 880 : 440,
      toneGain: isAccent ? 0.9 : 0.7
    })
    gain.gain.value = isAccent ? 0.42 : 0.34
    source.connect(gain)
    gain.connect(audioContext.destination)
    source.start(now)
  }, [])

  const tick = useCallback(() => {
    const beatsPerMeasure = parseBeatsPerMeasure(timeSignatureRef.current)
    const nextBeat = (beatRef.current % beatsPerMeasure) + 1
    beatRef.current = nextBeat
    setBeat(String(nextBeat))
    playClick(nextBeat === 1)
  }, [playClick])

  useEffect(() => {
    clearMetronomeInterval()

    if (!isEnabled || !isRunning) {
      beatRef.current = 0
      setBeat(null)
      return
    }

    const runtimeWindow = getBrowserWindow()
    if (!runtimeWindow) {
      return
    }

    tick()
    const intervalMs = Math.max(120, Math.round(60000 / parseBpm(bpmRef.current)))
    intervalRef.current = runtimeWindow.setInterval(tick, intervalMs)

    return () => {
      clearMetronomeInterval()
    }
  }, [clearMetronomeInterval, isEnabled, isRunning, bpm, timeSignature, tick])

  useEffect(() => {
    if (!isEnabled) {
      setIsRunning(false)
    }
  }, [isEnabled])

  useEffect(
    () => () => {
      clearMetronomeInterval()
      audioContextRef.current?.close().catch(() => {
        // Best effort cleanup.
      })
      audioContextRef.current = null
    },
    [clearMetronomeInterval]
  )

  const toggleMetronome = useCallback(() => {
    if (!isEnabled) {
      return
    }
    ensureAudioContext()
    setIsRunning(current => !current)
  }, [ensureAudioContext, isEnabled])

  const stopMetronome = useCallback(() => {
    clearMetronomeInterval()
    beatRef.current = 0
    setBeat(null)
    setIsRunning(false)
  }, [clearMetronomeInterval])

  return useMemo(
    () => ({
      bpm,
      bpmOptions: METRONOME_BPM_OPTIONS,
      timeSignature,
      timeSignatureOptions: METRONOME_TIME_SIGNATURE_OPTIONS,
      isRunning,
      beat,
      setBpm,
      setTimeSignature,
      stopMetronome,
      toggleMetronome
    }),
    [beat, bpm, isRunning, stopMetronome, timeSignature, toggleMetronome]
  )
}

function parseBpm(value: string) {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 72
}

function parseBeatsPerMeasure(value: string) {
  const parsed = Number(value.split('/')[0])
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 4
}

function normalizeBpm(value: string | number | null | undefined) {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? String(Math.round(parsed)) : '72'
}

function normalizeTimeSignature(value: string | null | undefined) {
  const candidate = value?.trim()
  if (!candidate) {
    return '4/4'
  }

  const exactMatch = METRONOME_TIME_SIGNATURE_OPTIONS.find(option => option.value === candidate)
  if (exactMatch) {
    return exactMatch.value
  }

  const numerator = candidate.match(/^\d+/)?.[0]
  const inferred = METRONOME_TIME_SIGNATURE_OPTIONS.find(option => option.value.startsWith(`${numerator}/`))
  return inferred?.value ?? '4/4'
}

function buildMetronomeClickBuffer({
  audioContext,
  frequency,
  toneGain
}: {
  audioContext: AudioContext
  frequency: number
  toneGain: number
}) {
  const sampleRate = audioContext.sampleRate
  const frameCount = Math.round(sampleRate * 0.1)
  const buffer = audioContext.createBuffer(1, frameCount, sampleRate)
  const output = buffer.getChannelData(0)
  const angularStep = 2 * Math.PI * frequency / sampleRate
  const shortDecay = 100 / sampleRate
  const mediumDecay = 200 / sampleRate
  const longDecay = 500 / sampleRate

  for (let frame = 0; frame < frameCount; frame += 1) {
    output[frame] =
      toneGain *
      (
        0.09 * Math.exp(-frame * shortDecay) * Math.sin(angularStep * frame) +
        0.34 * Math.exp(-frame * mediumDecay) * Math.sin(2 * angularStep * frame) +
        0.57 * Math.exp(-frame * longDecay) * Math.sin(6 * angularStep * frame)
      )
  }

  return buffer
}
