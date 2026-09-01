import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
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
    vi.clearAllMocks()
    window.history.replaceState({}, '', '/')
    vi.mocked(lifeAreaApi.getLifeAreas).mockResolvedValue([{ id: 'health', name: 'Health', displayOrder: 0, importance: 5, isArchived: false, creationTime: '' }])
    vi.mocked(habitApi.getHabits).mockResolvedValue([{
      id: 'walk', lifeAreaId: 'health', name: 'Walk', weekdayMask: 62, preferredTime: '07:30:00', isArchived: false,
      versions: [
        { id: 'full', mode: 1, title: 'Walk 30 minutes', targetMinutes: 30 },
        { id: 'minimum', mode: 2, title: 'Walk 10 minutes', targetMinutes: 10 },
        { id: 'restart', mode: 3, title: 'Put on shoes', targetMinutes: 2 },
      ],
    }])
    vi.mocked(habitApi.createHabit).mockResolvedValue({
      id: 'created', lifeAreaId: 'health', name: 'Walk', weekdayMask: 62, preferredTime: '07:30:00', isArchived: false,
      versions: [{ id: 'full-created', mode: 1, title: 'Walk 30 minutes', targetMinutes: 30 }],
    })
  })

  it('uses friendly labels for existing habit versions', async () => {
    renderPage()
    expect(await screen.findByText(/Default action: Walk 30 minutes/)).toBeInTheDocument()
    expect(screen.getByText(/Smaller option: Walk 10 minutes/)).toBeInTheDocument()
    expect(screen.getByText(/Restart plan: Put on shoes/)).toBeInTheDocument()
  })

  it('creates a simple habit without optional versions', async () => {
    renderPage()
    await screen.findByRole('option', { name: 'Health' })

    fireEvent.change(screen.getByLabelText('Life area'), { target: { value: 'health' } })
    fireEvent.change(screen.getByLabelText('Habit name'), { target: { value: '  Walk  ' } })
    fireEvent.change(screen.getByLabelText('Default action'), { target: { value: '  Walk 30 minutes  ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create habit' }))

    await waitFor(() => expect(habitApi.createHabit).toHaveBeenCalledTimes(1))
    const submitted = vi.mocked(habitApi.createHabit).mock.calls[0][0]
    expect(submitted).toMatchObject({
      lifeAreaId: 'health',
      name: 'Walk',
      fullTitle: 'Walk 30 minutes',
      fullTargetMinutes: 30,
    })
    expect(submitted).not.toHaveProperty('minimumTitle')
    expect(submitted).not.toHaveProperty('minimumTargetMinutes')
    expect(submitted).not.toHaveProperty('restartTitle')
    expect(submitted).not.toHaveProperty('restartTargetMinutes')
  })

  it('reveals and sends a smaller option only when selected', async () => {
    renderPage()
    await screen.findByRole('option', { name: 'Health' })
    expect(screen.queryByLabelText('Smaller option')).not.toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Life area'), { target: { value: 'health' } })
    fireEvent.change(screen.getByLabelText('Habit name'), { target: { value: 'Walk' } })
    fireEvent.change(screen.getByLabelText('Default action'), { target: { value: 'Walk 30 minutes' } })
    fireEvent.click(screen.getByLabelText('Add a smaller option for busy days'))
    fireEvent.change(screen.getByLabelText('Smaller option'), { target: { value: 'Walk around the block' } })
    fireEvent.change(screen.getByLabelText('Smaller option minutes'), { target: { value: '5' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create habit' }))

    await waitFor(() => expect(habitApi.createHabit).toHaveBeenCalledTimes(1))
    const submitted = vi.mocked(habitApi.createHabit).mock.calls[0][0]
    expect(submitted).toMatchObject({
      minimumTitle: 'Walk around the block',
      minimumTargetMinutes: 5,
    })
    expect(submitted).not.toHaveProperty('restartTitle')
    expect(submitted).not.toHaveProperty('restartTargetMinutes')
  })

  it('does not offer a restart version during creation', async () => {
    renderPage()
    const form = screen.getByRole('button', { name: 'Create habit' }).closest('form')
    expect(form).not.toBeNull()
    expect(within(form!).queryByText(/restart/i)).not.toBeInTheDocument()
    expect(within(form!).queryByRole('textbox', { name: /restart/i })).not.toBeInTheDocument()
  })

  it('preselects the life area carried from My Rhythm', async () => {
    window.history.replaceState({}, '', '/habits?lifeAreaId=health')
    renderPage()

    await screen.findByRole('option', { name: 'Health' })
    expect(screen.getByLabelText('Life area')).toHaveValue('health')
  })
})
