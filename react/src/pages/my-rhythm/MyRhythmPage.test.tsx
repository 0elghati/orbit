import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MyRhythmPage } from './MyRhythmPage'
import * as myRhythmApi from '@/lib/api/myRhythm'

vi.mock('@/lib/api/myRhythm', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api/myRhythm')>()
  return { ...actual, getMyRhythm: vi.fn() }
})

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => <a href={to}>{children}</a>,
}))

const connectedPlan: myRhythmApi.MyRhythmDto = {
  timeZoneId: 'UTC',
  firstDayOfWeek: 1,
  activeLifeAreaCount: 2,
  archivedLifeAreaCount: 0,
  activeHabitCount: 1,
  archivedHabitCount: 0,
  plannedOpportunitiesPerWeek: 3,
  areasWithoutActiveHabitsCount: 1,
  isTruncated: false,
  lifeAreas: [
    {
      id: 'health', name: 'Health', displayOrder: 0, importance: 5,
      activeHabitCount: 1, archivedHabitCount: 0, plannedOpportunitiesPerWeek: 3,
      habits: [{
        id: 'walk', lifeAreaId: 'health', name: 'Morning walk', weekdayMask: 42,
        scheduledDaysPerWeek: 3, preferredTime: '07:30:00',
        versions: [
          { id: 'full', mode: 1, title: 'Walk outside', targetMinutes: 20 },
          { id: 'minimum', mode: 2, title: 'Walk to the mailbox', targetMinutes: 5 },
          { id: 'restart', mode: 3, title: 'Put on shoes', targetMinutes: 2 },
        ],
      }],
    },
    {
      id: 'learning', name: 'Learning', displayOrder: 1, importance: 4,
      activeHabitCount: 0, archivedHabitCount: 0, plannedOpportunitiesPerWeek: 0, habits: [],
    },
  ],
}

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(<QueryClientProvider client={client}><MyRhythmPage /></QueryClientProvider>)
}

describe('MyRhythmPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(myRhythmApi.getMyRhythm).mockResolvedValue(connectedPlan)
  })

  it('connects areas, schedule, and ordinary action choices in one plan', async () => {
    renderPage()

    expect(await screen.findByRole('heading', { name: 'My Rhythm', level: 1 })).toBeInTheDocument()
    expect(screen.getByText('Monday, Wednesday, Friday · 07:30')).toBeInTheDocument()
    expect(screen.getByText('Walk outside')).toBeInTheDocument()
    expect(screen.getByText('Walk to the mailbox')).toBeInTheDocument()
    expect(screen.queryByText('Put on shoes')).not.toBeInTheDocument()
    expect(screen.queryByText(/Restart/)).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Add an action/ })).toHaveAttribute('href', '/habits?lifeAreaId=learning')
    expect(screen.getByRole('link', { name: 'Manage life areas' })).toHaveAttribute('href', '/life-areas')
    expect(screen.getByRole('link', { name: 'Manage actions' })).toHaveAttribute('href', '/habits')
  })

  it('shows a compact seven-day preview in the preferred week order', async () => {
    renderPage()

    const preview = await screen.findByLabelText('Your planned week')
    const daySections = Array.from(preview.querySelectorAll('section'))
    expect(daySections[0]).toHaveAttribute('aria-label', 'Monday')
    expect(daySections[6]).toHaveAttribute('aria-label', 'Sunday')
    expect(screen.getAllByText('Morning walk')).toHaveLength(4)
  })

  it('explains when bounded details are truncated', async () => {
    vi.mocked(myRhythmApi.getMyRhythm).mockResolvedValue({ ...connectedPlan, isTruncated: true })
    renderPage()
    expect(await screen.findByRole('status')).toHaveTextContent(/large plan/i)
  })

  it('sends an empty plan into the guided setup instead of disconnected administration', async () => {
    vi.mocked(myRhythmApi.getMyRhythm).mockResolvedValue({
      ...connectedPlan,
      activeLifeAreaCount: 0,
      activeHabitCount: 0,
      plannedOpportunitiesPerWeek: 0,
      areasWithoutActiveHabitsCount: 0,
      lifeAreas: [],
    })
    renderPage()
    expect(await screen.findByRole('link', { name: 'Build my first rhythm' })).toHaveAttribute('href', '/first-orbit')
  })

  it('keeps a load failure retryable', async () => {
    vi.mocked(myRhythmApi.getMyRhythm)
      .mockRejectedValueOnce(new Error('unavailable'))
      .mockResolvedValueOnce(connectedPlan)
    renderPage()

    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }))

    await waitFor(() => expect(myRhythmApi.getMyRhythm).toHaveBeenCalledTimes(2))
    expect(await screen.findByRole('heading', { name: 'My Rhythm', level: 1 })).toBeInTheDocument()
  })

  it('does not call a truncated area empty when active details were omitted', async () => {
    vi.mocked(myRhythmApi.getMyRhythm).mockResolvedValue({
      ...connectedPlan,
      activeLifeAreaCount: 1,
      activeHabitCount: 1,
      areasWithoutActiveHabitsCount: 0,
      isTruncated: true,
      lifeAreas: [{
        id: 'health', name: 'Health', displayOrder: 0, importance: 5,
        activeHabitCount: 1, archivedHabitCount: 0, plannedOpportunitiesPerWeek: 3, habits: [],
      }],
    })
    renderPage()

    expect(await screen.findByText('This area has active actions')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Add an action' })).not.toBeInTheDocument()
  })
})
