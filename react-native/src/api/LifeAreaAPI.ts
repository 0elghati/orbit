import api from './API';

export interface LifeAreaDto {
  id: string;
  name: string;
  displayOrder: number;
  importance: number;
  isArchived: boolean;
}

export interface LifeAreaInput {
  name: string;
  displayOrder: number;
  importance: number;
}

export const getLifeAreas = (includeArchived = false) =>
  api
    .get<{ items: LifeAreaDto[] }>('/api/app/life-area', { params: { includeArchived } })
    .then(({ data }) => data.items);

export const createLifeArea = (input: LifeAreaInput) =>
  api.post<LifeAreaDto>('/api/app/life-area', input).then(({ data }) => data);

export const updateLifeArea = (id: string, input: LifeAreaInput) =>
  api.put<LifeAreaDto>(`/api/app/life-area/${id}`, input).then(({ data }) => data);

export const archiveLifeArea = (id: string) => api.post(`/api/app/life-area/${id}/archive`);

export const restoreLifeArea = (id: string) => api.post(`/api/app/life-area/${id}/restore`);
