/**
 * Environment configuration.
 * Scriban placeholders are replaced during solution generation:
 * - 44329, 44329 for API and Auth Server ports
 * - Orbit is replaced with the actual project name
 */
const apiUrl = import.meta.env.VITE_API_URL ?? 'https://localhost:44329'
const authUrl = import.meta.env.VITE_AUTH_URL ?? 'https://localhost:44329'

export const env = {
  apiUrl,
  authUrl,
  oauth: {
    issuer: `${authUrl.replace(/\/$/, '')}/`,
    clientId: 'Orbit_App',
    redirectUri:
      import.meta.env.VITE_APP_URL ||
      (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173'),
    scope: 'openid profile email offline_access Orbit',
    responseType: 'code' as const,
  },
} as const
