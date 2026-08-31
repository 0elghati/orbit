import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { HomeEntryPage } from './HomeEntryPage'
import * as auth from '@/lib/auth/AuthContext'
import * as firstOrbitApi from '@/lib/api/firstOrbit'

vi.mock('@/lib/auth/AuthContext', () => ({ useAuth: vi.fn() }))
vi.mock('@/lib/api/firstOrbit', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api/firstOrbit')>()
  return { ...actual, getFirstOrbit: vi.fn() }
})
vi.mock('./HomePage', () => ({ HomePage: () => <div>Today home</div> }))
vi.mock('@tanstack/react-router', () => ({
  Navigate: ({ to }: { to: string }) => <div>Redirect to {to}</div>,
}))

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <QueryClientProvider client={client}>
      <HomeEntryPage />
    </QueryClientProvider>
  )
}

describe('HomeEntryPage', () => {
  beforeEach(() => vi.clearAllMocks())

  it('keeps the public landing page available to guests', () => {
    vi.mocked(auth.useAuth).mockReturnValue({
      isAuthenticated: false,
      isLoading: false,
    } as ReturnType<typeof auth.useAuth>)

    renderPage()

    expect(screen.getByText('Today home')).toBeInTheDocument()
    expect(firstOrbitApi.getFirstOrbit).not.toHaveBeenCalled()
  })

  it('routes an authenticated novice into First Orbit', async () => {
    vi.mocked(auth.useAuth).mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
    } as ReturnType<typeof auth.useAuth>)
    vi.mocked(firstOrbitApi.getFirstOrbit).mockResolvedValue({
      needsOnboarding: true,
      hasExistingPlan: false,
      status: 0,
      currentStep: 1,
      hasFlexibleVersion: false,
      reminderSetupConsidered: false,
      wantsReminder: false,
    })

    renderPage()

    expect(await screen.findByText('Redirect to /first-orbit')).toBeInTheDocument()
  })

  it('opens Today for an authenticated user with an existing plan', async () => {
    vi.mocked(auth.useAuth).mockReturnValue({
      isAuthenticated: true,
      isLoading: false,
    } as ReturnType<typeof auth.useAuth>)
    vi.mocked(firstOrbitApi.getFirstOrbit).mockResolvedValue({
      needsOnboarding: false,
      hasExistingPlan: true,
      status: 0,
      currentStep: 1,
      hasFlexibleVersion: false,
      reminderSetupConsidered: false,
      wantsReminder: false,
    })

    renderPage()

    expect(await screen.findByText('Today home')).toBeInTheDocument()
  })
})
