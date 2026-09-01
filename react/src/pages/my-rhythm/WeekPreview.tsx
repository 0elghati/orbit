import { useTranslation } from 'react-i18next'
import type { MyRhythmLifeAreaDto } from '@/lib/api/myRhythm'

export interface WeekdayDefinition {
  dayOfWeek: number
  bit: number
  shortKey: string
  longKey: string
}

export const weekdays: WeekdayDefinition[] = [
  { dayOfWeek: 0, bit: 1, shortKey: 'Orbit::Day:Sun', longKey: 'Orbit::Day:Sunday' },
  { dayOfWeek: 1, bit: 2, shortKey: 'Orbit::Day:Mon', longKey: 'Orbit::Day:Monday' },
  { dayOfWeek: 2, bit: 4, shortKey: 'Orbit::Day:Tue', longKey: 'Orbit::Day:Tuesday' },
  { dayOfWeek: 3, bit: 8, shortKey: 'Orbit::Day:Wed', longKey: 'Orbit::Day:Wednesday' },
  { dayOfWeek: 4, bit: 16, shortKey: 'Orbit::Day:Thu', longKey: 'Orbit::Day:Thursday' },
  { dayOfWeek: 5, bit: 32, shortKey: 'Orbit::Day:Fri', longKey: 'Orbit::Day:Friday' },
  { dayOfWeek: 6, bit: 64, shortKey: 'Orbit::Day:Sat', longKey: 'Orbit::Day:Saturday' },
]

export function orderWeekdays(firstDayOfWeek: number) {
  const start = firstDayOfWeek >= 0 && firstDayOfWeek <= 6 ? firstDayOfWeek : 1
  return [...weekdays.slice(start), ...weekdays.slice(0, start)]
}

export function WeekPreview({
  lifeAreas,
  firstDayOfWeek,
}: {
  lifeAreas: MyRhythmLifeAreaDto[]
  firstDayOfWeek: number
}) {
  const { t } = useTranslation()
  const habits = lifeAreas.flatMap((area) =>
    area.habits.map((habit) => ({ ...habit, lifeAreaName: area.name }))
  )

  return (
    <div className="overflow-x-auto pb-1">
      <div className="grid min-w-[46rem] grid-cols-7 gap-2" role="group" aria-label={t('Orbit::MyRhythm:WeekPreview:Label')}>
        {orderWeekdays(firstDayOfWeek).map((day) => {
          const planned = habits.filter((habit) => (habit.weekdayMask & day.bit) !== 0)
          const visible = planned.slice(0, 4)
          return (
            <section key={day.bit} className="min-h-32 rounded-lg border bg-muted/20 p-2" aria-label={t(day.longKey)}>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {t(day.shortKey)}
              </h3>
              <div className="mt-2 space-y-1.5">
                {visible.map((habit) => (
                  <div key={habit.id} className="rounded-md bg-background px-2 py-1.5 shadow-sm" title={`${habit.lifeAreaName} · ${habit.name}`}>
                    <p className="truncate text-xs font-medium">{habit.name}</p>
                    <p className="truncate text-[0.65rem] text-muted-foreground">
                      {habit.lifeAreaName} · {habit.preferredTime?.slice(0, 5) ?? t('Orbit::MyRhythm:AnyTime')}
                    </p>
                  </div>
                ))}
                {planned.length === 0 ? (
                  <p className="pt-1 text-[0.7rem] text-muted-foreground">{t('Orbit::MyRhythm:WeekPreview:Open')}</p>
                ) : null}
                {planned.length > visible.length ? (
                  <p className="text-[0.7rem] text-muted-foreground">
                    {t('Orbit::MyRhythm:WeekPreview:More', { count: planned.length - visible.length })}
                  </p>
                ) : null}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
