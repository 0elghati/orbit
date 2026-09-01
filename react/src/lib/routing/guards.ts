/**
 * Route guards for auth and permission checks.
 * Use in TanStack Router beforeLoad.
 */
import { redirect } from '@tanstack/react-router'
import { ensureAccessToken, userManager } from '@/lib/auth/userManager'
import { withTenantSigninContext } from '@/lib/auth/tenantContext'
import { appConfig, fetchAppConfig, isPolicyGranted } from '@/lib/auth/permissions'

export interface GuardContext {
  location: { href: string }
}

/**
 * Redirects unauthenticated users to OAuth login.
 * Call from protected route's beforeLoad.
 */
export async function authGuard({ location }: GuardContext) {
  const accessToken = await ensureAccessToken()
  const user = await userManager.getUser()
  if (!user || user.expired || !accessToken) {
    await userManager.signinRedirect(
      withTenantSigninContext({
        state: { returnUrl: location.href },
      })
    )
    throw new Error('Redirecting to login')
  }
}

/**
 * Factory for permission guard. Use for routes with requiredPolicy.
 * Runs authGuard first, then checks policy.
 */
export function createPermissionGuard(requiredPolicy: string) {
  return async (context: GuardContext) => {
    await authGuard(context)

    const snapshot = appConfig.getSnapshot() as { initialized?: boolean } | null
    if (!snapshot?.initialized) {
      const user = await userManager.getUser()
      await fetchAppConfig(user?.access_token ?? null)
    }

    if (!isPolicyGranted(requiredPolicy)) throw redirect({ to: '/403' })
  }
}
