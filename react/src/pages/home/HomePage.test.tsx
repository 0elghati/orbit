import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { HomePage } from './HomePage'
import * as auth from '@/lib/auth/AuthContext'
import * as todayApi from '@/lib/api/today'

vi.mock('@/lib/auth/AuthContext', () => ({ useAuth: vi.fn() }))
vi.mock('@/lib/api/today', () => ({
  getLocalTodayInput: () => ({ localDate: '2026-08-31', timeZoneId: 'UTC' }),
  materializeToday: vi.fn(),
  getToday: vi.fn(),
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
        localDate: '2026-08-31', timeZoneId: 'UTC', plannedLocalTime: '07:30:00',
        versions: [
          { id: 'full', mode: 1, title: 'Walk 30 minutes', targetMinutes: 30 },
          { id: 'minimum', mode: 2, title: 'Walk 10 minutes', targetMinutes: 10 },
          { id: 'restart', mode: 3, title: 'Put on shoes', targetMinutes: 2 },
        ],
      }],
    })
  })

  it('renders the bounded Today list when authenticated', async () => {
    vi.mocked(auth.useAuth).mockReturnValue({ isAuthenticated: true } as ReturnType<typeof auth.useAuth>)
    render(<HomePage />)
    expect(await screen.findByText('Morning walk')).toBeInTheDocument()
    expect(screen.getByText('Put on shoes')).toBeInTheDocument()
  })

  it('explains the product and offers sign in to a guest', () => {
    vi.mocked(auth.useAuth).mockReturnValue({ isAuthenticated: false, navigateToLogin: vi.fn() } as unknown as ReturnType<typeof auth.useAuth>)
    render(<HomePage />)
    expect(screen.getByText(/Build rhythm without demanding perfection/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument()
  })
})
