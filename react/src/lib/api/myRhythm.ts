import { api } from './axios'
import type { HabitVersionDto } from './habits'

export type FirstDayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6

export interface MyRhythmHabitDto {
  id: string
  lifeAreaId: string
  name: string
  weekdayMask: number
  scheduledDaysPerWeek: number
  preferredTime?: string | null
  versions: HabitVersionDto[]
}

export interface MyRhythmLifeAreaDto {
  id: string
  name: string
  displayOrder: number
  importance: number
  activeHabitCount: number
  archivedHabitCount: number
  plannedOpportunitiesPerWeek: number
  habits: MyRhythmHabitDto[]
}

export interface MyRhythmDto {
  timeZoneId: string
  firstDayOfWeek: FirstDayOfWeek
  activeLifeAreaCount: number
  archivedLifeAreaCount: number
  activeHabitCount: number
  archivedHabitCount: number
  plannedOpportunitiesPerWeek: number
  areasWithoutActiveHabitsCount: number
  isTruncated: boolean
  lifeAreas: MyRhythmLifeAreaDto[]
}

export const myRhythmQueryKey = ['orbit', 'my-rhythm'] as const

export function getMyRhythm() {
  return api
    .get<MyRhythmDto>('/app/my-rhythm')
    .then((response) => response.data)
}
