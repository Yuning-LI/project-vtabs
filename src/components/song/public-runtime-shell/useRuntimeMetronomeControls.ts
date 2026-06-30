'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getBrowserWindow } from '@/lib/runtime-core/client/browserEnvironment'

type UseRuntimeMetronomeControlsInput = {
  isEnabled: boolean
}

type BrowserWindowWithAudio = Window & {
  AudioContext?: typeof AudioContext
  webkitAudioContext?: typeof AudioContext
}

const METRONOME_BPM_OPTIONS = [
  { value: '40', label: '40 Grave' },
  { value: '46', label: '46 Largo' },
  { value: '56', label: '56 Adagio' },
  { value: '60', label: '60 Larghetto' },
  { value: '66', label: '66 Andante' },
  { value: '69', label: '69 Andantino' },
  { value: '72', label: '72 Andante' },
  { value: '88', label: '88 Moderato' },
  { value: '108', label: '108 Allegretto' },
  { value: '132', label: '132 Allegro' },
  { value: '160', label: '160 Vivace' },
  { value: '184', label: '184 Presto' },
  { value: '208', label: '208 Prestissimo' }
] as const

const METRONOME_TIME_SIGNATURE_OPTIONS = [
  { value: '2/4', label: '2/4' },
  { value: '3/4', label: '3/4' },
  { value: '4/4', label: '4/4' },
  { value: '6/8', label: '6/8' }
] as const

export function useRuntimeMetronomeControls({
  isEnabled
}: UseRuntimeMetronomeControlsInput) {
  const [bpm, setBpm] = useState('72')
  const [timeSignature, setTimeSignature] = useState('4/4')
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

    const oscillator = audioContext.createOscillator()
    const gain = audioContext.createGain()
    const now = audioContext.currentTime
    oscillator.type = 'square'
    oscillator.frequency.setValueAtTime(isAccent ? 1320 : 880, now)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(isAccent ? 0.22 : 0.14, now + 0.004)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065)
    oscillator.connect(gain)
    gain.connect(audioContext.destination)
    oscillator.start(now)
    oscillator.stop(now + 0.07)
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
      toggleMetronome
    }),
    [beat, bpm, isRunning, timeSignature, toggleMetronome]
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
