import api from './API';
import type { HabitVersionDto } from './HabitAPI';

export interface TodayInput {
  localDate: string;
  timeZoneId: string;
}

export interface TodayItemDto {
  id: string;
  habitId: string;
  lifeAreaId: string;
  habitName: string;
  lifeAreaName: string;
  localDate: string;
  timeZoneId: string;
  plannedLocalTime?: string | null;
  plannedAtUtc?: string | null;
  status: number;
  completion?: OccurrenceCompletionDto | null;
  syncState?: 'pending' | 'needsAttention';
  versions: HabitVersionDto[];
}

export interface OccurrenceCompletionDto {
  occurrenceId: string;
  habitVersionId: string;
  versionMode: number;
  versionTitle: string;
  targetMinutes: number;
  completedAtUtc: string;
  completedLocalDate: string;
  timeZoneId: string;
  clientMutationId: string;
}

export interface CompleteOccurrenceInput {
  habitVersionId: string;
  clientMutationId: string;
  completedAt: string;
  timeZoneId: string;
}

export interface TodayDto extends TodayInput {
  items: TodayItemDto[];
}

export const getLocalTodayInput = (date = new Date()): TodayInput => ({
  localDate: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
  timeZoneId: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
});

export const materializeToday = (input: TodayInput) => api.post('/api/app/today/materialize', input);

export const getToday = (input: TodayInput) =>
  api.get<TodayDto>('/api/app/today', { params: input }).then(({ data }) => data);

export const completeOccurrence = (id: string, input: CompleteOccurrenceInput) =>
  api
    .post<OccurrenceCompletionDto>(`/api/app/today/${id}/complete`, input)
    .then(({ data }) => data);
