import { api } from './axios'
import type { HabitVersionDto } from './habits'

export interface TodayInput {
  localDate: string
  timeZoneId: string
}

export interface TodayItemDto {
  id: string
  habitId: string
  lifeAreaId: string
  habitName: string
  lifeAreaName: string
  localDate: string
  timeZoneId: string
  plannedLocalTime?: string | null
  plannedAtUtc?: string | null
  source: 1 | 2
  status: number
  completion?: OccurrenceCompletionDto | null
  versions: HabitVersionDto[]
}

export interface OccurrenceCompletionDto {
  occurrenceId: string
  habitVersionId: string
  versionMode: number
  versionTitle: string
  targetMinutes: number
  completedAtUtc: string
  completedLocalDate: string
  timeZoneId: string
  clientMutationId: string
}

export interface CompleteOccurrenceInput {
  habitVersionId: string
  clientMutationId: string
  completedAt: string
  timeZoneId: string
}

export interface TodayDto extends TodayInput {
  items: TodayItemDto[]
}

export function materializeToday(input: TodayInput) {
  return api.post('/app/today/materialize', input)
}

export function getToday(input: TodayInput) {
  return api.get<TodayDto>('/app/today', { params: input }).then((response) => response.data)
}

export function completeOccurrence(id: string, input: CompleteOccurrenceInput) {
  return api
    .post<OccurrenceCompletionDto>(`/app/today/${id}/complete`, input)
    .then((response) => response.data)
}

export function getLocalTodayInput(date = new Date()): TodayInput {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return {
    localDate: `${year}-${month}-${day}`,
    timeZoneId: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
  }
}
