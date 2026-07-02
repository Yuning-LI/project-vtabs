'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { fetchRuntimeHtmlContainerPackage } from '@/lib/runtime-core/client/runtimeHtmlPackage'
import { getBrowserWindow } from '@/lib/runtime-core/client/browserEnvironment'
import { buildPublicRuntimeUrl } from '@/lib/runtime-core/publicRuntimePaths'
import type { RuntimeScriptEntry } from '@/lib/runtime-core/runtimeScriptTypes'

export type PublicRuntimeContainerPackagePayload = {
  bodyHtml: string
  styles: Array<{
    src: string
  }>
  scriptEntries: RuntimeScriptEntry[]
}

export type RuntimePackageRequestState = {
  queryString: string | null
  package: PublicRuntimeContainerPackagePayload | null
  status: 'idle' | 'loading' | 'loaded' | 'error'
  errorMessage: string | null
}

type RuntimePackageFetchEventDetails = Record<
  string,
  string | number | boolean | null
>

type RuntimePackageFetchReason =
  | 'initial-client-load'
  | 'package-key-change'
  | 'package-query-change'

type RuntimePackageDebugEvent = {
  changedParams: string
  changedParamsCount: number
  queryStringLength: number
  reason: RuntimePackageFetchReason
  songId: string
  status: 'start' | 'loaded' | 'error'
  timestamp: number
}

declare global {
  interface Window {
    __PUBLIC_RUNTIME_PACKAGE_REQUESTS__?: RuntimePackageDebugEvent[]
  }
}

type UseRuntimePackageRequestInput = {
  songId: string
  runtimeApiBasePath: string
  runtimeQueryString: string
  shouldUseContainerRuntimeHost: boolean
  hasServerContainerRuntimePackage: boolean
  initialActivePackage: PublicRuntimeContainerPackagePayload | null
  recordRuntimePackageFetchEvent?: (
    type: 'runtime_package_fetch_start' | 'runtime_package_fetch_end',
    details?: RuntimePackageFetchEventDetails
  ) => void
}

export function useRuntimePackageRequest({
  songId,
  runtimeApiBasePath,
  runtimeQueryString,
  shouldUseContainerRuntimeHost,
  hasServerContainerRuntimePackage,
  initialActivePackage,
  recordRuntimePackageFetchEvent
}: UseRuntimePackageRequestInput) {
  const [runtimePackageRequest, setRuntimePackageRequest] =
    useState<RuntimePackageRequestState>({
      queryString: null,
      package: null,
      status: 'idle',
      errorMessage: null
    })
  const initialRuntimeQueryStringRef = useRef<string | null>(null)
  const lastRuntimeQueryStringRef = useRef<string | null>(null)
  const runtimePackageKeyRef = useRef<string | null>(null)

  const activeContainerRuntimePackage = useMemo(
    () =>
      resolveActiveContainerRuntimePackage({
        initialRuntimeQueryString: initialRuntimeQueryStringRef.current,
        runtimeQueryString,
        serverPackage: initialActivePackage,
        clientPackageState: runtimePackageRequest
      }),
    [initialActivePackage, runtimePackageRequest, runtimeQueryString]
  )

  const isRuntimePackageLoading =
    shouldUseContainerRuntimeHost &&
    !activeContainerRuntimePackage &&
    runtimePackageRequest.queryString === runtimeQueryString &&
    runtimePackageRequest.status === 'loading'

  useEffect(() => {
    if (!shouldUseContainerRuntimeHost) {
      initialRuntimeQueryStringRef.current = null
      lastRuntimeQueryStringRef.current = null
      runtimePackageKeyRef.current = null
      setRuntimePackageRequest({
        queryString: null,
        package: null,
        status: 'idle',
        errorMessage: null
      })
      return
    }

    const packageKey = `${runtimeApiBasePath}:${songId}:container`
    const previousPackageKey = runtimePackageKeyRef.current
    const previousRuntimeQueryString = lastRuntimeQueryStringRef.current
    let fetchReason: RuntimePackageFetchReason = 'package-query-change'

    if (runtimePackageKeyRef.current !== packageKey) {
      fetchReason = previousPackageKey ? 'package-key-change' : 'initial-client-load'
      runtimePackageKeyRef.current = packageKey
      initialRuntimeQueryStringRef.current = hasServerContainerRuntimePackage
        ? runtimeQueryString
        : null
      lastRuntimeQueryStringRef.current = hasServerContainerRuntimePackage
        ? runtimeQueryString
        : null
      setRuntimePackageRequest({
        queryString: null,
        package: null,
        status: 'idle',
        errorMessage: null
      })
      if (hasServerContainerRuntimePackage) {
        return
      }
    }

    if (
      hasServerContainerRuntimePackage &&
      runtimeQueryString === initialRuntimeQueryStringRef.current
    ) {
      lastRuntimeQueryStringRef.current = runtimeQueryString
      setRuntimePackageRequest({
        queryString: null,
        package: null,
        status: 'idle',
        errorMessage: null
      })
      return
    }

    const abortController = new AbortController()
    const packageUrl = buildPublicRuntimeUrl(songId, {
      basePath: runtimeApiBasePath,
      params: runtimeQueryString
    })
    const fetchMetadata = buildRuntimePackageFetchMetadata({
      previousRuntimeQueryString,
      reason: fetchReason,
      runtimeQueryString,
      songId
    })
    lastRuntimeQueryStringRef.current = runtimeQueryString

    recordRuntimePackageDebugEvent({
      ...fetchMetadata,
      status: 'start'
    })
    recordRuntimePackageFetchEvent?.('runtime_package_fetch_start', {
      changedParams: fetchMetadata.changedParams,
      changedParamsCount: fetchMetadata.changedParamsCount,
      reason: fetchMetadata.reason,
      queryStringLength: runtimeQueryString.length,
      hasPublicFeaturePlayback: runtimeQueryString.includes('public_feature=playback'),
      hasPublicFeatureMetronome: runtimeQueryString.includes('public_feature=metronome')
    })

    setRuntimePackageRequest({
      queryString: runtimeQueryString,
      package: null,
      status: 'loading',
      errorMessage: null
    })

    fetchRuntimeHtmlContainerPackage(packageUrl, {
      signal: abortController.signal
    })
      .then(nextPackage => {
        if (abortController.signal.aborted) {
          return
        }

        setRuntimePackageRequest({
          queryString: runtimeQueryString,
          package: nextPackage,
          status: 'loaded',
          errorMessage: null
        })
        recordRuntimePackageDebugEvent({
          ...fetchMetadata,
          status: 'loaded'
        })
        recordRuntimePackageFetchEvent?.('runtime_package_fetch_end', {
          changedParams: fetchMetadata.changedParams,
          changedParamsCount: fetchMetadata.changedParamsCount,
          reason: fetchMetadata.reason,
          status: 'loaded',
          queryStringLength: runtimeQueryString.length
        })
      })
      .catch(error => {
        if (abortController.signal.aborted) {
          return
        }

        const errorMessage = getRuntimePackageErrorMessage(error)
        setRuntimePackageRequest({
          queryString: runtimeQueryString,
          package: null,
          status: 'error',
          errorMessage
        })
        recordRuntimePackageDebugEvent({
          ...fetchMetadata,
          status: 'error'
        })
        recordRuntimePackageFetchEvent?.('runtime_package_fetch_end', {
          changedParams: fetchMetadata.changedParams,
          changedParamsCount: fetchMetadata.changedParamsCount,
          reason: fetchMetadata.reason,
          status: 'error',
          errorMessageLength: errorMessage.length,
          queryStringLength: runtimeQueryString.length
        })
      })

    return () => {
      abortController.abort()
    }
  }, [
    hasServerContainerRuntimePackage,
    runtimeApiBasePath,
    runtimeQueryString,
    recordRuntimePackageFetchEvent,
    shouldUseContainerRuntimeHost,
    songId
  ])

  return {
    runtimePackageRequest,
    activeContainerRuntimePackage,
    isRuntimePackageLoading
  }
}

function buildRuntimePackageFetchMetadata({
  previousRuntimeQueryString,
  reason,
  runtimeQueryString,
  songId
}: {
  previousRuntimeQueryString: string | null
  reason: RuntimePackageFetchReason
  runtimeQueryString: string
  songId: string
}): Omit<RuntimePackageDebugEvent, 'status' | 'timestamp'> {
  const changedParams = getRuntimeQueryParamDiff(
    previousRuntimeQueryString,
    runtimeQueryString
  )

  return {
    changedParams: changedParams.join(','),
    changedParamsCount: changedParams.length,
    queryStringLength: runtimeQueryString.length,
    reason,
    songId
  }
}

function getRuntimeQueryParamDiff(previousQueryString: string | null, nextQueryString: string) {
  const previousParams = readRuntimeQueryParamEntries(previousQueryString)
  const nextParams = readRuntimeQueryParamEntries(nextQueryString)
  const keys = new Set([...previousParams.keys(), ...nextParams.keys()])
  const changedKeys: string[] = []

  for (const key of keys) {
    if (previousParams.get(key) !== nextParams.get(key)) {
      changedKeys.push(key)
    }
  }

  return changedKeys.sort()
}

function readRuntimeQueryParamEntries(queryString: string | null) {
  const params = new URLSearchParams(queryString ?? '')
  const entries = new Map<string, string>()
  for (const key of Array.from(params.keys()).sort()) {
    entries.set(key, params.getAll(key).sort().join('|'))
  }
  return entries
}

function recordRuntimePackageDebugEvent(
  event: Omit<RuntimePackageDebugEvent, 'timestamp'>
) {
  const runtimeWindow = getBrowserWindow()
  if (!runtimeWindow) {
    return
  }

  runtimeWindow.__PUBLIC_RUNTIME_PACKAGE_REQUESTS__ = [
    ...(runtimeWindow.__PUBLIC_RUNTIME_PACKAGE_REQUESTS__ ?? []).slice(-49),
    {
      ...event,
      timestamp: Date.now()
    }
  ]
}

function resolveActiveContainerRuntimePackage({
  initialRuntimeQueryString,
  runtimeQueryString,
  serverPackage,
  clientPackageState
}: {
  initialRuntimeQueryString: string | null
  runtimeQueryString: string
  serverPackage: PublicRuntimeContainerPackagePayload | null
  clientPackageState: RuntimePackageRequestState
}) {
  if (
    serverPackage &&
    (!initialRuntimeQueryString || runtimeQueryString === initialRuntimeQueryString)
  ) {
    return serverPackage
  }

  if (
    clientPackageState.queryString === runtimeQueryString &&
    clientPackageState.status === 'loaded'
  ) {
    return clientPackageState.package
  }

  return null
}

function getRuntimePackageErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) {
    return error.message
  }

  if (typeof error === 'string' && error) {
    return error
  }

  return 'Please try the control again.'
}
