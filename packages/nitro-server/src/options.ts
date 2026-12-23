import type { NuxtOptions } from '@nuxt/schema'
import type { NitroConfig } from 'nitro/types'
import { resolveAppBaseURL } from '@nuxt/kit/internal'

/**
 * The runtime config Nitro receives: `nitro.envPrefix` defaults to `NUXT_`, `nitro.envExpansion`
 * defaults to the given option, and a relative `app.baseURL` is resolved against the root. A
 * runtime config that needs none of these is returned as it is.
 */
export function resolveNitroRuntimeConfig (runtimeConfig: NitroConfig['runtimeConfig'], envExpansion?: boolean): NitroConfig['runtimeConfig'] {
  const app = runtimeConfig?.app as { baseURL?: unknown } | undefined
  const nitroValue = runtimeConfig?.nitro as unknown
  const nitro = nitroValue && typeof nitroValue === 'object' ? nitroValue as Record<string, unknown> : undefined
  const configuredBaseURL = typeof app?.baseURL === 'string' ? app.baseURL : undefined
  const baseURL = configuredBaseURL === undefined ? undefined : resolveAppBaseURL(configuredBaseURL)
  const relativeBaseURL = baseURL !== configuredBaseURL
  const setsEnvExpansion = envExpansion !== undefined && nitro?.envExpansion === undefined
  if (!runtimeConfig || (!relativeBaseURL && !setsEnvExpansion && nitro && 'envPrefix' in nitro)) {
    return runtimeConfig
  }
  return {
    ...runtimeConfig,
    app: relativeBaseURL ? { ...app, baseURL } : runtimeConfig.app,
    nitro: { envPrefix: 'NUXT_', ...nitro, ...setsEnvExpansion ? { envExpansion } : {} },
  } as NitroConfig['runtimeConfig']
}

/** The tracing channels Nitro forwards: `tracingChannel`, with `nitro.tracingChannel` merged on top. */
export function resolveNitroTracingChannel (options: Pick<NuxtOptions, 'tracingChannel' | 'nitro'>): NitroConfig['tracingChannel'] {
  const value = (options.nitro as NitroConfig).tracingChannel
  if (value === false) {
    return false
  }
  const override = value && typeof value === 'object' ? value : undefined
  if (!options.tracingChannel && !override) {
    return value === true ? {} : false
  }
  return { ...options.tracingChannel || {}, ...override }
}
