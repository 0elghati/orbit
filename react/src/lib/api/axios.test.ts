import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { InternalAxiosRequestConfig } from 'axios'

const mockGetUser = vi.fn()
const mockSigninRedirect = vi.fn()
const mockSigninSilent = vi.fn()
const mockEnsureAccessToken = vi.fn()
const mockRenewAccessToken = vi.fn()

vi.mock('@/lib/auth/userManager', () => ({
  ensureAccessToken: (...args: unknown[]) => mockEnsureAccessToken(...args),
  renewAccessToken: (...args: unknown[]) => mockRenewAccessToken(...args),
  userManager: {
    getUser: (...args: unknown[]) => mockGetUser(...args),
    signinRedirect: (...args: unknown[]) => mockSigninRedirect(...args),
    signinSilent: (...args: unknown[]) => mockSigninSilent(...args),
  },
}))

vi.mock('@/lib/runtimeConfig', () => ({
  getApiBaseUrl: () => 'https://api.example.com/api',
}))

vi.mock('@/lib/i18n/i18n', () => ({
  default: { language: 'en' },
}))

let api: typeof import('./axios').api
let setTenantId: typeof import('./axios').setTenantId

interface RequestInterceptorHandler {
  fulfilled: (
    config: InternalAxiosRequestConfig
  ) => InternalAxiosRequestConfig | Promise<InternalAxiosRequestConfig>
}

interface ResponseInterceptorHandler {
  rejected: (error: unknown) => Promise<unknown>
}

function getRequestHandler() {
  const interceptors = api.interceptors.request as unknown as {
    handlers: RequestInterceptorHandler[]
  }
  return interceptors.handlers[0]
}

function getResponseHandler() {
  const interceptors = api.interceptors.response as unknown as {
    handlers: ResponseInterceptorHandler[]
  }
  return interceptors.handlers[0]
}

function freshConfig(): InternalAxiosRequestConfig {
  return {
    headers: {},
    baseURL: '',
  } as InternalAxiosRequestConfig
}

describe('axios interceptors', () => {
  beforeEach(async () => {
    vi.resetModules()
    vi.clearAllMocks()
    mockGetUser.mockReset()
    mockGetUser.mockResolvedValue(null)
    mockSigninSilent.mockReset()
    mockEnsureAccessToken.mockReset()
    mockEnsureAccessToken.mockImplementation(async () => {
      const user = await mockGetUser()
      return user?.access_token ?? null
    })
    mockRenewAccessToken.mockReset()
    mockRenewAccessToken.mockResolvedValue(null)
    sessionStorage.clear()
    const module = await import('./axios')
    api = module.api
    setTenantId = module.setTenantId
  })

  describe('request interceptor', () => {
    it('sets baseURL from runtime config', async () => {
      mockGetUser.mockResolvedValue(null)

      const handler = getRequestHandler()
      const result = await handler.fulfilled(freshConfig())
      expect(result.baseURL).toBe('https://api.example.com/api')
    })

    it('adds Bearer token when user has access_token', async () => {
      mockGetUser.mockResolvedValue({ access_token: 'my-token' })

      const handler = getRequestHandler()
      const result = await handler.fulfilled(freshConfig())
      expect(result.headers.Authorization).toBe('Bearer my-token')
    })

    it('does not add Authorization header when no user', async () => {
      mockGetUser.mockResolvedValue(null)

      const handler = getRequestHandler()
      const result = await handler.fulfilled(freshConfig())
      expect(result.headers.Authorization).toBeUndefined()
    })

    it('redirects before sending a token-less request when renewal cannot provide a token', async () => {
      mockGetUser.mockResolvedValue({ refresh_token: 'refresh-token' })
      mockEnsureAccessToken.mockResolvedValue(null)
      mockSigninRedirect.mockResolvedValue(undefined)

      const handler = getRequestHandler()
      await expect(handler.fulfilled(freshConfig())).rejects.toThrow(
        'Unauthorized - redirecting to login'
      )
      expect(mockSigninRedirect).toHaveBeenCalled()
    })

    it('does not redirect before sending a token-less request when skipAuthRedirect is true', async () => {
      mockGetUser.mockResolvedValue({ refresh_token: 'refresh-token' })
      mockEnsureAccessToken.mockResolvedValue(null)

      const handler = getRequestHandler()
      const config = {
        ...freshConfig(),
        skipAuthRedirect: true,
      }
      const result = await handler.fulfilled(config)

      expect(result).toBe(config)
      expect(result.headers.Authorization).toBeUndefined()
      expect(mockSigninRedirect).not.toHaveBeenCalled()
    })

    it('adds tenant header when tenant ID is set', async () => {
      mockGetUser.mockResolvedValue(null)
      setTenantId('tenant-123')

      const handler = getRequestHandler()
      const result = await handler.fulfilled(freshConfig())
      expect(result.headers.__tenant).toBe('tenant-123')
    })

    it('adds Accept-Language header from i18n', async () => {
      mockGetUser.mockResolvedValue(null)

      const handler = getRequestHandler()
      const result = await handler.fulfilled(freshConfig())
      expect(result.headers['Accept-Language']).toBe('en')
    })
  })

  describe('response interceptor', () => {
    it('redirects to login on 401', async () => {
      mockSigninRedirect.mockResolvedValue(undefined)

      const error = {
        response: { status: 401 },
        config: { url: '/some-api', skipAuthRedirect: false },
      }

      const handler = getResponseHandler()

      await expect(handler.rejected(error)).rejects.toThrow(
        'Unauthorized - redirecting to login'
      )
      expect(mockSigninRedirect).toHaveBeenCalled()
    })

    it('silently renews and retries a 401 once when a refresh token exists', async () => {
      const adapter = vi.fn().mockResolvedValue({
        data: { ok: true },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {},
      })
      const config = {
        url: '/some-api',
        skipAuthRedirect: false,
        headers: {} as Record<string, string>,
        adapter,
        authRetryAttempted: false,
      }
      const error = {
        response: { status: 401 },
        config,
      }

      mockGetUser.mockResolvedValue({ refresh_token: 'refresh-token' })
      mockRenewAccessToken.mockResolvedValue({ access_token: 'renewed-token' })

      const handler = getResponseHandler()
      const result = await handler.rejected(error)

      expect(result).toMatchObject({ data: { ok: true } })
      expect(mockRenewAccessToken).toHaveBeenCalled()
      expect(config.headers.Authorization).toBe('Bearer renewed-token')
      expect(config.authRetryAttempted).toBe(true)
      expect(adapter).toHaveBeenCalled()
      expect(mockSigninRedirect).not.toHaveBeenCalled()
    })

    it('does not redirect on 401 when skipAuthRedirect is true', async () => {
      const error = {
        response: { status: 401 },
        config: { url: '/some-api', skipAuthRedirect: true },
      }

      const handler = getResponseHandler()

      await expect(handler.rejected(error)).rejects.toEqual(error)
      expect(mockSigninRedirect).not.toHaveBeenCalled()
    })

    it('redirects to /403 on non-mutating GET 403', async () => {
      const error = {
        response: { status: 403 },
        config: { method: 'get' },
      }

      const handler = getResponseHandler()

      await expect(handler.rejected(error)).rejects.toThrow('Forbidden')
      expect(window.location.pathname).toBe('/403')
    })

    it('passes through mutating 403 responses so callers can show ABP errors', async () => {
      const error = {
        response: {
          status: 403,
          data: {
            error: {
              code: 'Volo.Abp.Identity:010004',
              message:
                'There is already an organization unit with name IT.',
            },
          },
        },
        config: { method: 'post' },
      }

      const handler = getResponseHandler()

      await expect(handler.rejected(error)).rejects.toEqual(error)
    })

    it('does not redirect on 403 when skip403Redirect is true', async () => {
      const error = {
        response: { status: 403 },
        config: { method: 'get', skip403Redirect: true },
      }

      const handler = getResponseHandler()

      await expect(handler.rejected(error)).rejects.toEqual(error)
    })

    it('passes through other errors', async () => {
      const error = {
        response: { status: 500 },
        config: {},
      }

      const handler = getResponseHandler()

      await expect(handler.rejected(error)).rejects.toEqual(error)
    })
  })

  describe('setTenantId', () => {
    it('stores tenant ID in sessionStorage', () => {
      setTenantId('abc')
      expect(sessionStorage.getItem('abp_tenant_id')).toBe('abc')
    })

    it('removes tenant ID when null', () => {
      setTenantId('abc')
      setTenantId(null)
      expect(sessionStorage.getItem('abp_tenant_id')).toBeNull()
    })
  })
})
