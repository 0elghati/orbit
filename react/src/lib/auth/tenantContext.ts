import type { SigninRedirectArgs } from 'oidc-client-ts'

/** ABP session-storage key populated when the user switches tenant. */
export const ABP_TENANT_KEY = 'abp_tenant_id'

export function getCurrentTenantId(): string | null {
  if (typeof window === 'undefined') return null

  try {
    return window.sessionStorage.getItem(ABP_TENANT_KEY)
  } catch {
    return null
  }
}

/**
 * Makes the intended tenant explicit on every interactive authorization request.
 *
 * ABP resolves the query-string contributor before its tenant cookie. Sending an
 * empty value therefore means "host" and prevents an old localhost tenant cookie
 * from trapping a host user on the tenant-not-found page.
 */
export function withTenantSigninContext(
  args: SigninRedirectArgs = {}
): SigninRedirectArgs {
  return {
    ...args,
    extraQueryParams: {
      __tenant: getCurrentTenantId() ?? '',
      ...args.extraQueryParams,
    },
  }
}
