import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { HomePage } from './HomePage'
import * as auth from '@/lib/auth/AuthContext'
import * as todayApi from '@/lib/api/today'

vi.mock('@/lib/auth/AuthContext', () => ({ useAuth: vi.fn() }))
vi.mock('@/lib/api/today', () => ({
  getLocalTodayInput: () => ({ localDate: '2026-08-31', timeZoneId: 'UTC' }),
  materializeToday: vi.fn(),
  getToday: vi.fn(),
  completeOccurrence: vi.fn(),
}))

describe('HomePage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(todayApi.materializeToday).mockResolvedValue({} as never)
    vi.mocked(todayApi.getToday).mockResolvedValue({
      localDate: '2026-08-31',
      timeZoneId: 'UTC',
      items: [{
        id: 'occurrence', habitId: 'habit', lifeAreaId: 'health', habitName: 'Morning walk', lifeAreaName: 'Health',
        localDate: '2026-08-31', timeZoneId: 'UTC', plannedLocalTime: '07:30:00', source: 1,
        status: 1, completion: null,
        versions: [
          { id: 'full', mode: 1, title: 'Walk 30 minutes', targetMinutes: 30 },
          { id: 'minimum', mode: 2, title: 'Walk 10 minutes', targetMinutes: 10 },
          { id: 'restart', mode: 3, title: 'Put on shoes', targetMinutes: 2 },
        ],
      }],
    })
    vi.mocked(todayApi.completeOccurrence).mockResolvedValue({
      occurrenceId: 'occurrence', habitVersionId: 'full', versionMode: 1,
      versionTitle: 'Walk 30 minutes', targetMinutes: 30,
      completedAtUtc: '2026-08-31T08:00:00Z', completedLocalDate: '2026-08-31',
      timeZoneId: 'UTC', clientMutationId: '11111111-1111-4111-8111-111111111111',
    })
  })

  it('renders the bounded Today list when authenticated', async () => {
    vi.mocked(auth.useAuth).mockReturnValue({ isAuthenticated: true } as ReturnType<typeof auth.useAuth>)
    render(<HomePage />)
    expect(await screen.findByText('Morning walk')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Mark done/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Smaller option/ })).toBeInTheDocument()
    expect(screen.queryByText(/Restart/)).not.toBeInTheDocument()
  })

  it('records a selected version and replaces actions with completion evidence', async () => {
    vi.mocked(auth.useAuth).mockReturnValue({ isAuthenticated: true } as ReturnType<typeof auth.useAuth>)
    render(<HomePage />)

    fireEvent.click(await screen.findByRole('button', { name: /Mark done/ }))

    await waitFor(() => expect(todayApi.completeOccurrence).toHaveBeenCalledWith(
      'occurrence',
      expect.objectContaining({ habitVersionId: 'full', timeZoneId: 'UTC' }),
    ))
    expect(await screen.findByText('Done for today')).toBeInTheDocument()
    expect(screen.getByText(/Walk 30 minutes/)).toBeInTheDocument()
  })

  it('explains the product and offers sign in to a guest', () => {
    vi.mocked(auth.useAuth).mockReturnValue({ isAuthenticated: false, navigateToLogin: vi.fn() } as unknown as ReturnType<typeof auth.useAuth>)
    render(<HomePage />)
    expect(screen.getByText(/Build habits that fit real life/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
  })

  it('keeps a basic habit to one ordinary action', async () => {
    vi.mocked(auth.useAuth).mockReturnValue({ isAuthenticated: true } as ReturnType<typeof auth.useAuth>)
    vi.mocked(todayApi.getToday).mockResolvedValue({
      localDate: '2026-08-31',
      timeZoneId: 'UTC',
      items: [{
        id: 'occurrence', habitId: 'habit', lifeAreaId: 'health', habitName: 'Morning walk', lifeAreaName: 'Health',
        localDate: '2026-08-31', timeZoneId: 'UTC', plannedLocalTime: '07:30:00', source: 1, status: 1, completion: null,
        versions: [{ id: 'full', mode: 1, title: 'Walk 30 minutes', targetMinutes: 30 }],
      }],
    })

    render(<HomePage />)

    expect(await screen.findByRole('button', { name: /Mark done/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Smaller option/ })).not.toBeInTheDocument()
    expect(screen.queryByText(/Restart/)).not.toBeInTheDocument()
  })
})
