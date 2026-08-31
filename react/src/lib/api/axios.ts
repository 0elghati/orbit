/**
 * Axios instance with ABP auth interceptors.
 * - Request: Bearer token, __tenant (multi-tenancy), X-Requested-With, Accept-Language, Content-Type
 * - Response: 401 → redirect to login, 403 GET/navigation failures → redirect to forbidden
 *   (unless skip403Redirect is set). Mutating 403 failures keep the ABP error body so callers can show it.
 * - baseURL: Resolved from runtimeConfig (dynamic-env.json) at request time
 */
import type { InternalAxiosRequestConfig } from 'axios'
import axios from 'axios'
import { ensureAccessToken, renewAccessToken, userManager } from '@/lib/auth/userManager'
import { getApiBaseUrl } from '@/lib/runtimeConfig'
import i18n from '@/lib/i18n/i18n'

declare module 'axios' {
  interface AxiosRequestConfig {
    skipAuthRedirect?: boolean
    skip403Redirect?: boolean
    authRetryAttempted?: boolean
  }
}

/** ABP sessionStorage key for current tenant (set by tenant switch). */
const ABP_TENANT_KEY = 'abp_tenant_id'

function isMutatingRequest(method?: string): boolean {
  return ['post', 'put', 'patch', 'delete'].includes(
    method?.toLowerCase() ?? ''
  )
}

/**
 * Gets the current tenant ID for multi-tenancy.
 * Used when user has switched tenant; otherwise backend resolves from token.
 */
function getTenantId(): string | null {
  if (typeof window === 'undefined') return null
  return sessionStorage.getItem(ABP_TENANT_KEY)
}

/**
 * Sets the current tenant ID (call from tenant switch component).
 */
export function setTenantId(tenantId: string | null): void {
  if (typeof window === 'undefined') return
  if (tenantId) {
    sessionStorage.setItem(ABP_TENANT_KEY, tenantId)
  } else {
    sessionStorage.removeItem(ABP_TENANT_KEY)
  }
}

export const api = axios.create({
  baseURL: '',
  headers: {
    'X-Requested-With': 'XMLHttpRequest',
    'Content-Type': 'application/json',
  },
})

/** Extended request config for opt-out of auth/forbidden redirects. */
export interface AbpApiRequestConfig {
  /** When true, 401 will NOT trigger redirect to login. */
  skipAuthRedirect?: boolean
  /** When true, 403 will NOT trigger redirect to /403. */
  skip403Redirect?: boolean
  /** Internal guard to avoid repeated silent-renew retries for the same request. */
  authRetryAttempted?: boolean
}

async function tryRefreshAccessToken(): Promise<string | null> {
  return (await renewAccessToken())?.access_token ?? null
}

async function addAuthorizationHeader(
  config: InternalAxiosRequestConfig
): Promise<void> {
  if (config.authRetryAttempted && config.headers.Authorization) {
    return
  }

  const userBeforeRenew = await userManager.getUser()
  const accessToken = await ensureAccessToken()
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
    return
  }

  if (
    config.skipAuthRedirect !== true &&
    (userBeforeRenew?.refresh_token || userBeforeRenew?.access_token)
  ) {
    await userManager.signinRedirect()
    throw new Error('Unauthorized - redirecting to login')
  }
}

async function handleUnauthorizedResponse(
  error: unknown
): Promise<unknown> {
  const config = (error as {
    config?: AbpApiRequestConfig & InternalAxiosRequestConfig & { url?: string }
  }).config
  const isTokenRequest = config?.url?.includes('/connect/token')

  if (!config || isTokenRequest) {
    return Promise.reject(new Error('Unauthorized'))
  }

  if (!config.authRetryAttempted) {
    config.authRetryAttempted = true
    const accessToken = await tryRefreshAccessToken()
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`
      return api(config)
    }
  }

  await userManager.signinRedirect()
  return Promise.reject(new Error('Unauthorized - redirecting to login'))
}

api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig & AbpApiRequestConfig) => {
    config.baseURL = getApiBaseUrl()
    await addAuthorizationHeader(config)

    const tenantId = getTenantId()
    if (tenantId && !config.headers.__tenant) {
      config.headers.__tenant = tenantId
    }

    if (i18n?.language) {
      config.headers['Accept-Language'] =
        config.headers['Accept-Language'] ?? i18n.language
    }

    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status
    const config = error.config as (AbpApiRequestConfig & {
      method?: string
    }) | undefined
    const skipAuthRedirect = config?.skipAuthRedirect === true

    if (status === 401 && !skipAuthRedirect) {
      return handleUnauthorizedResponse(error)
    }

    if (
      status === 403 &&
      config?.skip403Redirect !== true &&
      !isMutatingRequest(config?.method)
    ) {
      window.history.pushState({}, '', '/403')
      window.dispatchEvent(new PopStateEvent('popstate'))
      return Promise.reject(new Error('Forbidden'))
    }

    return Promise.reject(error)
  }
)
