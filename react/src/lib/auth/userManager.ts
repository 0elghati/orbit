import { createAbpReactOidcAuth } from '@volo/abp-react-oidc-auth'
import type { StateStore, User } from 'oidc-client-ts'
import { getOAuthConfig } from '@/lib/runtimeConfig'

type OidcClient = ReturnType<typeof createAbpReactOidcAuth>
type OidcUserManager = ReturnType<OidcClient['getUserManager']>

let instance: OidcUserManager | null = null
let client: OidcClient | null = null
let initPromise: Promise<void> | null = null
let renewPromise: Promise<User | null> | null = null
const SILENT_RENEW_STORAGE_KEY = 'abp.oidc.silent-renew'
const USER_STORE_STORAGE_KEY_PREFIX = 'abp.oidc.user.'

function getSilentRedirectUri(): string | undefined {
  return typeof window !== 'undefined'
    ? `${window.location.origin}/silent-renew.html`
    : undefined
}

function getBrowserLocalStorage(): Storage | null {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    return window.localStorage
  } catch {
    return null
  }
}

function redactAccessToken(value: string): string | null {
  try {
    const user = JSON.parse(value) as Record<string, unknown>
    if (!user.refresh_token) {
      return null
    }

    delete user.access_token
    return JSON.stringify(user)
  } catch {
    return null
  }
}

function createPersistentRefreshTokenUserStore(
  storageKeyPrefix: string
): StateStore {
  const memoryStore = new Map<string, string>()

  function getPersistentKey(key: string): string {
    return `${storageKeyPrefix}${key}`
  }

  return {
    async set(key, value) {
      memoryStore.set(key, value)

      const storage = getBrowserLocalStorage()
      const redactedValue = redactAccessToken(value)
      if (!storage) {
        return
      }

      if (redactedValue) {
        storage.setItem(getPersistentKey(key), redactedValue)
      } else {
        storage.removeItem(getPersistentKey(key))
      }
    },
    async get(key) {
      return (
        memoryStore.get(key) ??
        getBrowserLocalStorage()?.getItem(getPersistentKey(key)) ??
        null
      )
    },
    async remove(key) {
      const value =
        memoryStore.get(key) ??
        getBrowserLocalStorage()?.getItem(getPersistentKey(key)) ??
        null
      memoryStore.delete(key)
      getBrowserLocalStorage()?.removeItem(getPersistentKey(key))
      return value
    },
    async getAllKeys() {
      const keys = new Set(memoryStore.keys())
      const storage = getBrowserLocalStorage()
      if (storage) {
        for (let i = 0; i < storage.length; i++) {
          const storageKey = storage.key(i)
          if (storageKey?.startsWith(storageKeyPrefix)) {
            keys.add(storageKey.slice(storageKeyPrefix.length))
          }
        }
      }

      return Array.from(keys)
    },
  }
}

function storeSilentRenewConfig(
  config: ReturnType<typeof getOAuthConfig>,
  silentRedirectUri: string | undefined,
  userStoreStorageKeyPrefix: string
): void {
  if (typeof window === 'undefined' || !silentRedirectUri) {
    return
  }

  localStorage.setItem(
    SILENT_RENEW_STORAGE_KEY,
    JSON.stringify({
      authority: config.issuer,
      clientId: config.clientId,
      redirectUri: silentRedirectUri,
      scope: config.scope,
      responseType: config.responseType,
      userStoreStorageKeyPrefix,
    })
  )
}

function isRefreshTokenRejected(error: unknown): boolean {
  const code = (error as { error?: string } | null)?.error
  return (
    code === 'invalid_grant' ||
    code === 'invalid_token' ||
    code === 'login_required' ||
    code === 'interaction_required' ||
    code === 'consent_required' ||
    code === 'access_denied'
  )
}

export async function renewAccessToken(): Promise<User | null> {
  if (!instance) {
    return null
  }

  if (!renewPromise) {
    const target = instance
    renewPromise = target
      .signinSilent()
      .catch(async (error) => {
        if (isRefreshTokenRejected(error)) {
          await target.removeUser()
        }

        return null
      })
      .finally(() => {
        renewPromise = null
      })
  }

  return renewPromise
}

export async function ensureAccessToken(): Promise<string | null> {
  if (!instance) {
    return null
  }

  const user = await instance.getUser()
  if (!user?.refresh_token) {
    return user?.access_token ?? null
  }

  if (user.access_token && !user.expired) {
    return user.access_token
  }

  return (await renewAccessToken())?.access_token ?? null
}

async function restoreAccessTokenFromRefreshToken(): Promise<void> {
  if (!instance) {
    return
  }

  const user = await instance.getUser()
  if (!user?.refresh_token || user.access_token) {
    return
  }

  await renewAccessToken()
}

export function initUserManager(): Promise<void> {
  if (initPromise) {
    return initPromise
  }

  const config = getOAuthConfig()
  const userStorePrefix = `oidc.${config.clientId}`
  const userStoreStorageKeyPrefix = `${USER_STORE_STORAGE_KEY_PREFIX}${config.clientId}.`
  const silentRedirectUri = getSilentRedirectUri()

  storeSilentRenewConfig(config, silentRedirectUri, userStoreStorageKeyPrefix)

  client = createAbpReactOidcAuth({
    authority: config.issuer,
    clientId: config.clientId,
    redirectUri: config.redirectUri,
    postLogoutRedirectUri: config.redirectUri,
    scope: config.scope,
    responseType: config.responseType,
    automaticSilentRenew: true,
    userStore: createPersistentRefreshTokenUserStore(userStoreStorageKeyPrefix),
    userStorePrefix,
    silentRedirectUri,
  })

  instance = client.getUserManager()
  initPromise = client.init().then(restoreAccessTokenFromRefreshToken)
  return initPromise
}

export function getAuthClient(): OidcClient {
  if (!client) {
    throw new Error(
      'OIDC client is not initialized. Call initUserManager() after loadRuntimeConfig() in main.tsx.'
    )
  }

  return client
}

export const userManager = new Proxy({} as OidcUserManager, {
  get(_, prop) {
    if (!instance) {
      throw new Error(
        'userManager not initialized. Call initUserManager() after loadRuntimeConfig() in main.tsx.'
      )
    }
    return (instance as unknown as Record<string | symbol, unknown>)[prop]
  },
})
