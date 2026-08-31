import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from './axios'
import {
  completeFirstOrbit,
  getFirstOrbit,
  saveFirstOrbitAction,
  saveFirstOrbitFocus,
  saveFirstOrbitPreferences,
  saveFirstOrbitSchedule,
  type FirstOrbitStateDto,
} from './firstOrbit'

vi.mock('./axios', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
  },
}))

const state: FirstOrbitStateDto = {
  needsOnboarding: true,
  hasExistingPlan: false,
  status: 1,
  currentStep: 1,
  hasFlexibleVersion: false,
  reminderSetupConsidered: false,
  wantsReminder: false,
}

describe('First Orbit API', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(api.get).mockResolvedValue({ data: state } as never)
    vi.mocked(api.post).mockResolvedValue({ data: state } as never)
  })

  it('uses the ABP conventional First Orbit endpoints', async () => {
    const preferences = { timeZoneId: 'Africa/Casablanca', firstDayOfWeek: 1 }
    const focus = { lifeAreaName: 'Health', outcome: 'Feel more energetic' }
    const action = {
      habitName: 'Morning walk',
      defaultActionTitle: 'Walk outside',
      defaultTargetMinutes: 20,
      hasFlexibleVersion: false,
      minimumActionTitle: null,
      minimumTargetMinutes: null,
    }
    const schedule = { weekdayMask: 6, preferredTime: '07:30', wantsReminder: true }
    const complete = {
      clientMutationId: '11111111-1111-4111-8111-111111111111',
      localDate: '2026-09-01',
    }

    await getFirstOrbit()
    await saveFirstOrbitPreferences(preferences)
    await saveFirstOrbitFocus(focus)
    await saveFirstOrbitAction(action)
    await saveFirstOrbitSchedule(schedule)
    await completeFirstOrbit(complete)

    expect(api.get).toHaveBeenCalledWith('/app/first-orbit')
    expect(api.post).toHaveBeenNthCalledWith(1, '/app/first-orbit/save-preferences', preferences)
    expect(api.post).toHaveBeenNthCalledWith(2, '/app/first-orbit/save-focus', focus)
    expect(api.post).toHaveBeenNthCalledWith(3, '/app/first-orbit/save-action', action)
    expect(api.post).toHaveBeenNthCalledWith(4, '/app/first-orbit/save-schedule', schedule)
    expect(api.post).toHaveBeenNthCalledWith(5, '/app/first-orbit/complete', complete)
  })
})
