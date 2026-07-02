'use client'

import { useCallback } from 'react'
import type { PublicRuntimeHostCommandMessage } from '@/lib/runtime-core/bridge/publicRuntimeMessageTypes'
import { dispatchContainerRuntimeCommand } from '../runtime-host/containerRuntimeTransport'
import type { PublicRuntimeHostController } from '../PublicRuntimeHostController'

type UseRuntimeShellCommandRouterInput = {
  runtimeHostControllerRef: React.MutableRefObject<PublicRuntimeHostController | null>
  shouldUseContainerRuntimeHost: boolean
}

export function useRuntimeShellCommandRouter({
  runtimeHostControllerRef,
  shouldUseContainerRuntimeHost
}: UseRuntimeShellCommandRouterInput) {
  const dispatchRuntimeCommand = useCallback(
    (message: PublicRuntimeHostCommandMessage) => {
      if (runtimeHostControllerRef.current?.dispatchCommand(message)) {
        return true
      }

      if (shouldUseContainerRuntimeHost) {
        return dispatchContainerRuntimeCommand(message)
      }

      return false
    },
    [runtimeHostControllerRef, shouldUseContainerRuntimeHost]
  )

  return { dispatchRuntimeCommand }
}
