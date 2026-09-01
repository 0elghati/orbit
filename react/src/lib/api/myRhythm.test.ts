import { beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from './axios'
import { getMyRhythm, type MyRhythmDto } from './myRhythm'

vi.mock('./axios', () => ({
  api: {
    get: vi.fn(),
  },
}))

const rhythm: MyRhythmDto = {
  timeZoneId: 'Africa/Casablanca',
  firstDayOfWeek: 1,
  activeLifeAreaCount: 1,
  archivedLifeAreaCount: 0,
  activeHabitCount: 1,
  archivedHabitCount: 0,
  plannedOpportunitiesPerWeek: 3,
  areasWithoutActiveHabitsCount: 0,
  isTruncated: false,
  lifeAreas: [],
}

describe('My Rhythm API', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(api.get).mockResolvedValue({ data: rhythm } as never)
  })

  it('gets the connected plan from the ABP conventional endpoint', async () => {
    await expect(getMyRhythm()).resolves.toBe(rhythm)
    expect(api.get).toHaveBeenCalledWith('/app/my-rhythm')
  })
})
