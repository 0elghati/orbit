export interface OrbitWeekday {
  dayOfWeek: number
  bit: number
  shortKey: string
  longKey: string
}

export const orbitWeekdays: OrbitWeekday[] = [
  { dayOfWeek: 0, bit: 1, shortKey: 'Orbit::Day:Sun', longKey: 'Orbit::Day:Sunday' },
  { dayOfWeek: 1, bit: 2, shortKey: 'Orbit::Day:Mon', longKey: 'Orbit::Day:Monday' },
  { dayOfWeek: 2, bit: 4, shortKey: 'Orbit::Day:Tue', longKey: 'Orbit::Day:Tuesday' },
  { dayOfWeek: 3, bit: 8, shortKey: 'Orbit::Day:Wed', longKey: 'Orbit::Day:Wednesday' },
  { dayOfWeek: 4, bit: 16, shortKey: 'Orbit::Day:Thu', longKey: 'Orbit::Day:Thursday' },
  { dayOfWeek: 5, bit: 32, shortKey: 'Orbit::Day:Fri', longKey: 'Orbit::Day:Friday' },
  { dayOfWeek: 6, bit: 64, shortKey: 'Orbit::Day:Sat', longKey: 'Orbit::Day:Saturday' },
]

export function getDetectedTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
}

export function getLocalDateInTimeZone(timeZoneId: string, date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: timeZoneId,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const values = new Map(parts.map((part) => [part.type, part.value]))
  const year = values.get('year')
  const month = values.get('month')
  const day = values.get('day')

  if (!year || !month || !day) {
    throw new Error('The selected time zone could not be resolved.')
  }

  return `${year}-${month}-${day}`
}

export function orderWeekdays(firstDayOfWeek: number): OrbitWeekday[] {
  const normalized = firstDayOfWeek >= 0 && firstDayOfWeek <= 6 ? firstDayOfWeek : 1
  return [...orbitWeekdays.slice(normalized), ...orbitWeekdays.slice(0, normalized)]
}

export function getSelectedWeekdays(weekdayMask: number): OrbitWeekday[] {
  return orbitWeekdays.filter((day) => (weekdayMask & day.bit) !== 0)
}

export function toTimeInputValue(value?: string | null): string {
  return value ? value.slice(0, 5) : ''
}
