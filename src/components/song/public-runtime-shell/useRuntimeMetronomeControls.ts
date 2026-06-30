'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  PUBLIC_RUNTIME_METRONOME_CONTROL_MESSAGE,
  PUBLIC_RUNTIME_METRONOME_STATUS_MESSAGE
} from '@/lib/runtime-core/bridge/publicRuntimeMessageTypes'
import { getBrowserWindow } from '@/lib/runtime-core/client/browserEnvironment'
import { dispatchContainerRuntimeCommand } from '../runtime-host/containerRuntimeTransport'
import {
  subscribeToPublicRuntimeHostMessages,
  type PublicRuntimeHostController
} from '../PublicRuntimeHostController'

type UseRuntimeMetronomeControlsInput = {
  songId: string
  isEnabled: boolean
  shouldUseContainerRuntimeHost: boolean
  runtimeHostControllerRef: React.MutableRefObject<PublicRuntimeHostController | null>
}

const METRONOME_BPM_OPTIONS = [
  { value: '40', label: '40 Grave' },
  { value: '46', label: '46 Largo' },
  { value: '56', label: '56 Adagio' },
  { value: '60', label: '60 Larghetto' },
  { value: '66', label: '66 Andante' },
  { value: '69', label: '69 Andantino' },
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
  songId,
  isEnabled,
  shouldUseContainerRuntimeHost,
  runtimeHostControllerRef
}: UseRuntimeMetronomeControlsInput) {
  const [bpm, setBpm] = useState('72')
  const [timeSignature, setTimeSignature] = useState('4/4')
  const [isRunning, setIsRunning] = useState(false)
  const [beat, setBeat] = useState<string | null>(null)

  const postMetronomeCommand = useCallback(
    (action: 'start' | 'stop' | 'toggle' | 'sync', next?: {
      bpm?: string
      timeSignature?: string
    }) => {
      if (!getBrowserWindow()) {
        return false
      }

      const message = {
        type: PUBLIC_RUNTIME_METRONOME_CONTROL_MESSAGE,
        songId,
        action,
        bpm: next?.bpm ?? bpm,
        timeSignature: next?.timeSignature ?? timeSignature
      }
      const runtimeHost = runtimeHostControllerRef.current
      if (runtimeHost?.dispatchCommand(message)) {
        return true
      }

      if (shouldUseContainerRuntimeHost) {
        return dispatchContainerRuntimeCommand(message)
      }

      return false
    },
    [
      bpm,
      runtimeHostControllerRef,
      shouldUseContainerRuntimeHost,
      songId,
      timeSignature
    ]
  )

  useEffect(
    () =>
      subscribeToPublicRuntimeHostMessages(songId, data => {
        if (data.type !== PUBLIC_RUNTIME_METRONOME_STATUS_MESSAGE) {
          return
        }

        setIsRunning(data.isRunning)
        setBeat(data.beat)
        if (data.bpm) {
          setBpm(data.bpm)
        }
        if (data.timeSignature) {
          setTimeSignature(data.timeSignature)
        }
      }),
    [songId]
  )

  useEffect(() => {
    if (!isEnabled) {
      setIsRunning(false)
      setBeat(null)
      return
    }

    postMetronomeCommand('sync')
  }, [isEnabled, postMetronomeCommand])

  const handleBpmChange = useCallback(
    (nextBpm: string) => {
      setBpm(nextBpm)
      if (isEnabled) {
        postMetronomeCommand('sync', { bpm: nextBpm })
      }
    },
    [isEnabled, postMetronomeCommand]
  )

  const handleTimeSignatureChange = useCallback(
    (nextTimeSignature: string) => {
      setTimeSignature(nextTimeSignature)
      if (isEnabled) {
        postMetronomeCommand('sync', { timeSignature: nextTimeSignature })
      }
    },
    [isEnabled, postMetronomeCommand]
  )

  const toggleMetronome = useCallback(() => {
    if (!isEnabled) {
      return
    }
    postMetronomeCommand(isRunning ? 'stop' : 'start')
  }, [isEnabled, isRunning, postMetronomeCommand])

  return useMemo(
    () => ({
      bpm,
      bpmOptions: METRONOME_BPM_OPTIONS,
      timeSignature,
      timeSignatureOptions: METRONOME_TIME_SIGNATURE_OPTIONS,
      isRunning,
      beat,
      setBpm: handleBpmChange,
      setTimeSignature: handleTimeSignatureChange,
      toggleMetronome
    }),
    [
      beat,
      bpm,
      handleBpmChange,
      handleTimeSignatureChange,
      isRunning,
      timeSignature,
      toggleMetronome
    ]
  )
}
