import { describe, expect, it } from 'vitest'
import {
  getLocalDateInTimeZone,
  orderWeekdays,
} from './firstOrbitUtils'

describe('First Orbit date helpers', () => {
  it('computes the kickoff date in the selected timezone', () => {
    const instant = new Date('2026-08-31T12:30:00Z')

    expect(getLocalDateInTimeZone('Pacific/Kiritimati', instant)).toBe('2026-09-01')
  })

  it('honors the selected first day of the week', () => {
    expect(orderWeekdays(1).map((day) => day.dayOfWeek)).toEqual([1, 2, 3, 4, 5, 6, 0])
  })
})
