import { api } from './axios'

export type HabitVersionMode = 1 | 2 | 3

export interface HabitVersionDto {
  id: string
  mode: HabitVersionMode
  title: string
  targetMinutes: number
}

export interface HabitDto {
  id: string
  lifeAreaId: string
  name: string
  weekdayMask: number
  preferredTime?: string | null
  isArchived: boolean
  versions: HabitVersionDto[]
}

export interface HabitInput {
  lifeAreaId: string
  name: string
  weekdayMask: number
  preferredTime?: string | null
  fullTitle: string
  fullTargetMinutes: number
  minimumTitle?: string | null
  minimumTargetMinutes?: number | null
  restartTitle?: string | null
  restartTargetMinutes?: number | null
}

export function getHabits(includeArchived = false) {
  return api.get<{ items: HabitDto[] }>('/app/habit', { params: { includeArchived } }).then((r) => r.data.items)
}

export function createHabit(input: HabitInput) {
  return api.post<HabitDto>('/app/habit', input).then((r) => r.data)
}

export function updateHabit(id: string, input: HabitInput) {
  return api.put<HabitDto>(`/app/habit/${id}`, input).then((r) => r.data)
}

export function archiveHabit(id: string) {
  return api.post(`/app/habit/${id}/archive`)
}

export function restoreHabit(id: string) {
  return api.post(`/app/habit/${id}/restore`)
}
