import { useEffect, useRef, type ReactNode } from 'react'
import type { SigninRedirectArgs } from 'oidc-client-ts'
import { getAuthClient } from './userManager'
import { withTenantSigninContext } from './tenantContext'
import { appConfig, fetchAppConfig } from './permissions'
import { getOAuthConfig } from '@/lib/runtimeConfig'

async function revokeToken(
  token: string | undefined,
  tokenTypeHint: 'access_token' | 'refresh_token'
): Promise<void> {
  if (!token) {
    return
  }

  const body = new URLSearchParams({
    token,
    client_id: getOAuthConfig().clientId,
    token_type_hint: tokenTypeHint,
  })

  await fetch(new URL('connect/revocation', getOAuthConfig().issuer).toString(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })
}

async function revokeCurrentTokens(): Promise<void> {
  const user = await getAuthClient().getUserManager().getUser()
  if (!user) {
    return
  }

  await Promise.allSettled([
    revokeToken(user.access_token, 'access_token'),
    revokeToken(user.refresh_token, 'refresh_token'),
  ])
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const authClient = getAuthClient()
  const callbackProcessedRef = useRef(false)

  // Handle OIDC redirect callback (?code=&state= in URL)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (!params.has('code') || !params.has('state')) return
    if (callbackProcessedRef.current) return
    callbackProcessedRef.current = true
    void authClient.handleSigninCallback().then(() =>
      window.history.replaceState({}, document.title, window.location.pathname)
    )
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Restore app config from an already-authenticated OIDC session on page refresh.
  // The subscribe callback below can miss the initial userLoaded event if the OIDC
  // library emits it before the listener is attached, leaving menus/username empty.
  useEffect(() => {
    void (async () => {
      const user = await authClient.getUserManager().getUser()
      if (user && !user.expired) {
        await fetchAppConfig(user.access_token ?? null)
      }
    })()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch app config on every user load (initial session or new login)
  useEffect(() => {
    return authClient.subscribe(async (event) => {
      if (event.eventName === 'userLoaded' && event.isAuthenticated) {
        await fetchAppConfig(event.user?.access_token ?? null)
      }
      if (event.eventName === 'userUnloaded') appConfig.clear()
    })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return <authClient.AuthProvider>{children}</authClient.AuthProvider>
}

export function useAuth() {
  const ctx = getAuthClient().useAuth()

  return {
    ...ctx,
    login: (args?: SigninRedirectArgs) =>
      ctx.login(withTenantSigninContext(args)),
    logout: async () => {
      await revokeCurrentTokens()
      await ctx.logout()
    },
    navigateToLogin: () => void ctx.login(withTenantSigninContext()),
  }
}
