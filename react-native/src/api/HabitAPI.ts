import api from './API';

export interface HabitVersionDto {
  id: string;
  mode: 1 | 2 | 3;
  title: string;
  targetMinutes: number;
}

export interface HabitDto {
  id: string;
  lifeAreaId: string;
  name: string;
  weekdayMask: number;
  preferredTime?: string | null;
  isArchived: boolean;
  versions: HabitVersionDto[];
}

export interface HabitInput {
  lifeAreaId: string;
  name: string;
  weekdayMask: number;
  preferredTime?: string | null;
  fullTitle: string;
  fullTargetMinutes: number;
  minimumTitle: string;
  minimumTargetMinutes: number;
  restartTitle: string;
  restartTargetMinutes: number;
}

export const getHabits = (includeArchived = false) =>
  api.get<{ items: HabitDto[] }>('/api/app/habit', { params: { includeArchived } }).then(({ data }) => data.items);

export const createHabit = (input: HabitInput) =>
  api.post<HabitDto>('/api/app/habit', input).then(({ data }) => data);

export const archiveHabit = (id: string) => api.post(`/api/app/habit/${id}/archive`);
