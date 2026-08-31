import { api } from './axios'

export type FirstOrbitStatus = 0 | 1 | 2
export type FirstOrbitStep = 1 | 2 | 3 | 4 | 5 | 6

export const firstOrbitQueryKey = ['orbit', 'first-orbit'] as const

export interface FirstOrbitStateDto {
  needsOnboarding: boolean
  hasExistingPlan: boolean
  status: FirstOrbitStatus
  currentStep: FirstOrbitStep
  timeZoneId?: string | null
  firstDayOfWeek?: number | null
  lifeAreaName?: string | null
  outcome?: string | null
  habitName?: string | null
  defaultActionTitle?: string | null
  defaultTargetMinutes?: number | null
  hasFlexibleVersion: boolean
  minimumActionTitle?: string | null
  minimumTargetMinutes?: number | null
  weekdayMask?: number | null
  preferredTime?: string | null
  reminderSetupConsidered: boolean
  wantsReminder: boolean
  completedOnboardingVersion?: number | null
  completedAtUtc?: string | null
  createdLifeAreaId?: string | null
  createdHabitId?: string | null
}

export interface SaveFirstOrbitPreferencesInput {
  timeZoneId: string
  firstDayOfWeek: number
}

export interface SaveFirstOrbitFocusInput {
  lifeAreaName: string
  outcome: string
}

export interface SaveFirstOrbitActionInput {
  habitName: string
  defaultActionTitle: string
  defaultTargetMinutes: number
  hasFlexibleVersion: boolean
  minimumActionTitle: string | null
  minimumTargetMinutes: number | null
}

export interface SaveFirstOrbitScheduleInput {
  weekdayMask: number
  preferredTime: string | null
  wantsReminder: boolean
}

export interface CompleteFirstOrbitInput {
  clientMutationId: string
  localDate: string
}

export function getFirstOrbit() {
  return api
    .get<FirstOrbitStateDto>('/app/first-orbit')
    .then((response) => response.data)
}

export function saveFirstOrbitPreferences(input: SaveFirstOrbitPreferencesInput) {
  return api
    .post<FirstOrbitStateDto>('/app/first-orbit/save-preferences', input)
    .then((response) => response.data)
}

export function saveFirstOrbitFocus(input: SaveFirstOrbitFocusInput) {
  return api
    .post<FirstOrbitStateDto>('/app/first-orbit/save-focus', input)
    .then((response) => response.data)
}

export function saveFirstOrbitAction(input: SaveFirstOrbitActionInput) {
  return api
    .post<FirstOrbitStateDto>('/app/first-orbit/save-action', input)
    .then((response) => response.data)
}

export function saveFirstOrbitSchedule(input: SaveFirstOrbitScheduleInput) {
  return api
    .post<FirstOrbitStateDto>('/app/first-orbit/save-schedule', input)
    .then((response) => response.data)
}

export function completeFirstOrbit(input: CompleteFirstOrbitInput) {
  return api
    .post<FirstOrbitStateDto>('/app/first-orbit/complete', input)
    .then((response) => response.data)
}
