import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { FirstOrbitPage } from './FirstOrbitPage'
import * as firstOrbitApi from '@/lib/api/firstOrbit'
import { getLocalDateInTimeZone } from './firstOrbitUtils'

vi.mock('@/lib/api/firstOrbit', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/api/firstOrbit')>()
  return {
    ...actual,
    getFirstOrbit: vi.fn(),
    saveFirstOrbitPreferences: vi.fn(),
    saveFirstOrbitFocus: vi.fn(),
    saveFirstOrbitAction: vi.fn(),
    saveFirstOrbitSchedule: vi.fn(),
    completeFirstOrbit: vi.fn(),
  }
})

vi.mock('@tanstack/react-router', () => ({
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
}))

function state(
  overrides: Partial<firstOrbitApi.FirstOrbitStateDto> = {}
): firstOrbitApi.FirstOrbitStateDto {
  return {
    needsOnboarding: true,
    hasExistingPlan: false,
    status: 1,
    currentStep: 1,
    timeZoneId: 'UTC',
    firstDayOfWeek: 1,
    lifeAreaName: null,
    outcome: null,
    habitName: null,
    defaultActionTitle: null,
    defaultTargetMinutes: null,
    hasFlexibleVersion: false,
    minimumActionTitle: null,
    minimumTargetMinutes: null,
    weekdayMask: null,
    preferredTime: null,
    reminderSetupConsidered: false,
    wantsReminder: false,
    ...overrides,
  }
}

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return {
    client,
    ...render(
      <QueryClientProvider client={client}>
        <FirstOrbitPage />
      </QueryClientProvider>
    ),
  }
}

describe('FirstOrbitPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('resumes at the authoritative step and progressively reveals a smaller action', async () => {
    const actionState = state({
      currentStep: 3,
      lifeAreaName: 'Health',
      outcome: 'Feel more energetic',
      habitName: 'Morning walk',
      defaultActionTitle: 'Walk outside',
      defaultTargetMinutes: 20,
    })
    vi.mocked(firstOrbitApi.getFirstOrbit).mockResolvedValue(actionState)
    vi.mocked(firstOrbitApi.saveFirstOrbitAction).mockResolvedValue(state({
      ...actionState,
      currentStep: 4,
      hasFlexibleVersion: true,
      minimumActionTitle: 'Walk to the mailbox',
      minimumTargetMinutes: 5,
    }))

    renderPage()

    expect(await screen.findByRole('heading', { name: /Choose one action/ })).toBeInTheDocument()
    expect(screen.queryByText(/Restart/)).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('checkbox', { name: /Add a smaller option/ }))
    fireEvent.change(screen.getByLabelText('What is the smaller action?'), {
      target: { value: 'Walk to the mailbox' },
    })
    fireEvent.change(screen.getAllByLabelText('Minutes')[1], {
      target: { value: '5' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }))

    await waitFor(() => expect(firstOrbitApi.saveFirstOrbitAction).toHaveBeenCalled())
    expect(vi.mocked(firstOrbitApi.saveFirstOrbitAction).mock.calls[0][0]).toEqual({
      habitName: 'Morning walk',
      defaultActionTitle: 'Walk outside',
      defaultTargetMinutes: 20,
      hasFlexibleVersion: true,
      minimumActionTitle: 'Walk to the mailbox',
      minimumTargetMinutes: 5,
    })
    expect(await screen.findByRole('heading', { name: /realistic place/ })).toBeInTheDocument()
  })

  it('preserves the chosen recurrence and records reminder intent honestly', async () => {
    const scheduleState = state({
      currentStep: 4,
      timeZoneId: 'UTC',
      lifeAreaName: 'Health',
      outcome: 'Feel more energetic',
      habitName: 'Morning walk',
      defaultActionTitle: 'Walk outside',
      defaultTargetMinutes: 20,
      weekdayMask: 2,
    })
    vi.mocked(firstOrbitApi.getFirstOrbit).mockResolvedValue(scheduleState)
    vi.mocked(firstOrbitApi.saveFirstOrbitSchedule).mockImplementation(async (input) => state({
      ...scheduleState,
      currentStep: 5,
      weekdayMask: input.weekdayMask,
      preferredTime: input.preferredTime,
      reminderSetupConsidered: true,
      wantsReminder: input.wantsReminder,
    }))

    renderPage()

    expect(await screen.findByText(/one-time kickoff action for Today/)).toBeInTheDocument()
    expect(screen.getByText(/Browser reminder delivery is not enabled yet/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('checkbox', { name: /Remember that I want a reminder/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Review my plan' }))

    await waitFor(() => expect(firstOrbitApi.saveFirstOrbitSchedule).toHaveBeenCalled())
    const input = vi.mocked(firstOrbitApi.saveFirstOrbitSchedule).mock.calls[0][0]
    expect(input.weekdayMask).toBe(2)
    expect(input.wantsReminder).toBe(true)
    expect(await screen.findByText(/does not deliver browser reminders yet/)).toBeInTheDocument()
  })

  it('reuses the completion mutation id and local date when a retry is needed', async () => {
    const confirmationState = state({
      currentStep: 5,
      timeZoneId: 'Pacific/Kiritimati',
      lifeAreaName: 'Health',
      outcome: 'Feel more energetic',
      habitName: 'Morning walk',
      defaultActionTitle: 'Walk outside',
      defaultTargetMinutes: 20,
      weekdayMask: 127,
      reminderSetupConsidered: true,
    })
    vi.mocked(firstOrbitApi.getFirstOrbit).mockResolvedValue(confirmationState)
    vi.mocked(firstOrbitApi.completeFirstOrbit)
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(state({
        ...confirmationState,
        needsOnboarding: false,
        hasExistingPlan: true,
        status: 2,
        currentStep: 6,
      }))

    renderPage()

    const createButton = await screen.findByRole('button', { name: 'Create my first Orbit' })
    fireEvent.click(createButton)
    expect(await screen.findByRole('alert')).toHaveTextContent('could not be created')
    fireEvent.click(createButton)

    await waitFor(() => expect(firstOrbitApi.completeFirstOrbit).toHaveBeenCalledTimes(2))
    const first = vi.mocked(firstOrbitApi.completeFirstOrbit).mock.calls[0][0]
    const second = vi.mocked(firstOrbitApi.completeFirstOrbit).mock.calls[1][0]
    expect(second).toEqual(first)
    expect(first.clientMutationId).toBeTruthy()
    expect(first.localDate).toBe(getLocalDateInTimeZone('Pacific/Kiritimati'))
    expect(await screen.findByText('Your first Orbit is ready')).toBeInTheDocument()
  })

  it('does not change the recurring schedule while creating the kickoff occurrence', async () => {
    const chosenDayBit = 2
    const confirmationState = state({
      currentStep: 5,
      timeZoneId: 'UTC',
      lifeAreaName: 'Health',
      outcome: 'Feel more energetic',
      habitName: 'Morning walk',
      defaultActionTitle: 'Walk outside',
      defaultTargetMinutes: 20,
      weekdayMask: chosenDayBit,
      reminderSetupConsidered: true,
    })
    vi.mocked(firstOrbitApi.getFirstOrbit).mockResolvedValue(confirmationState)
    vi.mocked(firstOrbitApi.completeFirstOrbit).mockResolvedValue(state({
      ...confirmationState,
      needsOnboarding: false,
      hasExistingPlan: true,
      status: 2,
      currentStep: 6,
      weekdayMask: chosenDayBit,
    }))

    renderPage()
    fireEvent.click(await screen.findByRole('button', { name: 'Create my first Orbit' }))

    await waitFor(() => expect(firstOrbitApi.completeFirstOrbit).toHaveBeenCalled())
    expect(firstOrbitApi.saveFirstOrbitSchedule).not.toHaveBeenCalled()
    expect(await screen.findByText('Your first Orbit is ready')).toBeInTheDocument()
  })

  it('does not force guided setup onto a user who already has a plan', async () => {
    vi.mocked(firstOrbitApi.getFirstOrbit).mockResolvedValue(state({
      needsOnboarding: false,
      hasExistingPlan: true,
      status: 0,
      currentStep: 1,
    }))

    renderPage()

    expect(await screen.findByText('You already have a plan')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'See Today' })).toBeInTheDocument()
    expect(screen.queryByText('Make Orbit match your week')).not.toBeInTheDocument()
  })
})
