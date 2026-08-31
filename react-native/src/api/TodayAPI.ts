import api from './API';
import type { HabitVersionDto } from './HabitAPI';

export interface TodayInput {
  localDate: string;
  timeZoneId: string;
}

export interface TodayItemDto {
  id: string;
  habitName: string;
  lifeAreaName: string;
  plannedLocalTime?: string | null;
  versions: HabitVersionDto[];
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
