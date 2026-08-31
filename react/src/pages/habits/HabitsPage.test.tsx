import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { HabitsPage } from './HabitsPage'
import * as habitApi from '@/lib/api/habits'
import * as lifeAreaApi from '@/lib/api/lifeAreas'

vi.mock('@/lib/api/habits', () => ({
  getHabits: vi.fn(), createHabit: vi.fn(), archiveHabit: vi.fn(), restoreHabit: vi.fn(),
}))
vi.mock('@/lib/api/lifeAreas', () => ({ getLifeAreas: vi.fn() }))

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  return render(<QueryClientProvider client={client}><HabitsPage /></QueryClientProvider>)
}

describe('HabitsPage', () => {
  beforeEach(() => {
    vi.mocked(lifeAreaApi.getLifeAreas).mockResolvedValue([{ id: 'health', name: 'Health', displayOrder: 0, importance: 5, isArchived: false, creationTime: '' }])
    vi.mocked(habitApi.getHabits).mockResolvedValue([{
      id: 'walk', lifeAreaId: 'health', name: 'Walk', weekdayMask: 62, preferredTime: '07:30:00', isArchived: false,
      versions: [
        { id: 'full', mode: 1, title: 'Walk 30 minutes', targetMinutes: 30 },
        { id: 'minimum', mode: 2, title: 'Walk 10 minutes', targetMinutes: 10 },
        { id: 'restart', mode: 3, title: 'Put on shoes', targetMinutes: 2 },
      ],
    }])
  })

  it('shows all three versions for a habit', async () => {
    renderPage()
    expect(await screen.findByText(/Full: Walk 30 minutes/)).toBeInTheDocument()
    expect(screen.getByText(/Minimum: Walk 10 minutes/)).toBeInTheDocument()
    expect(screen.getByText(/Restart: Put on shoes/)).toBeInTheDocument()
  })
})
