import { beforeEach, describe, expect, it } from 'vitest'
import {
  ABP_TENANT_KEY,
  getCurrentTenantId,
  withTenantSigninContext,
} from './tenantContext'

describe('tenant authorization context', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  it('makes the host context explicit when no tenant is selected', () => {
    expect(withTenantSigninContext()).toEqual({
      extraQueryParams: { __tenant: '' },
    })
  })

  it('forwards the currently selected tenant', () => {
    sessionStorage.setItem(ABP_TENANT_KEY, 'tenant-42')

    expect(getCurrentTenantId()).toBe('tenant-42')
    expect(withTenantSigninContext()).toEqual({
      extraQueryParams: { __tenant: 'tenant-42' },
    })
  })

  it('preserves redirect state and explicit query parameters', () => {
    sessionStorage.setItem(ABP_TENANT_KEY, 'tenant-42')

    expect(
      withTenantSigninContext({
        state: { returnUrl: '/my-rhythm' },
        extraQueryParams: { prompt: 'login', __tenant: 'tenant-99' },
      })
    ).toEqual({
      state: { returnUrl: '/my-rhythm' },
      extraQueryParams: { __tenant: 'tenant-99', prompt: 'login' },
    })
  })
})
