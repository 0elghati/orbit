import { api } from './axios'

export interface LifeAreaDto {
  id: string
  name: string
  displayOrder: number
  importance: number
  isArchived: boolean
  creationTime: string
}

export interface LifeAreaInput {
  name: string
  displayOrder: number
  importance: number
}

export function getLifeAreas(includeArchived = false) {
  return api
    .get<{ items: LifeAreaDto[] }>('/app/life-area', { params: { includeArchived } })
    .then((response) => response.data.items)
}

export function createLifeArea(input: LifeAreaInput) {
  return api.post<LifeAreaDto>('/app/life-area', input).then((response) => response.data)
}

export function updateLifeArea(id: string, input: LifeAreaInput) {
  return api.put<LifeAreaDto>(`/app/life-area/${id}`, input).then((response) => response.data)
}

export function archiveLifeArea(id: string) {
  return api.post(`/app/life-area/${id}/archive`)
}

export function restoreLifeArea(id: string) {
  return api.post(`/app/life-area/${id}/restore`)
}
