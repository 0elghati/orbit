import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { CalendarDays, CircleAlert, Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getMyRhythm, myRhythmQueryKey, type MyRhythmHabitDto } from '@/lib/api/myRhythm'
import { WeekPreview, orderWeekdays } from './WeekPreview'

export function MyRhythmPage() {
  const { t } = useTranslation()
  const rhythmQuery = useQuery({ queryKey: myRhythmQueryKey, queryFn: getMyRhythm })

  if (rhythmQuery.isPending) {
    return <p className="py-12 text-center text-muted-foreground">{t('Orbit::MyRhythm:Loading')}</p>
  }

  if (rhythmQuery.isError || !rhythmQuery.data) {
    return (
      <Card className="mx-auto mt-12 max-w-lg">
        <CardContent className="space-y-4 p-8 text-center">
          <p className="text-muted-foreground">{t('Orbit::MyRhythm:Error')}</p>
          <Button variant="outline" onClick={() => void rhythmQuery.refetch()}>{t('Orbit::MyRhythm:TryAgain')}</Button>
        </CardContent>
      </Card>
    )
  }

  const rhythm = rhythmQuery.data
  if (rhythm.activeLifeAreaCount === 0) {
    return (
      <Card className="mx-auto mt-12 max-w-xl text-center">
        <CardHeader>
          <CardTitle>{t('Orbit::MyRhythm:Empty:Title')}</CardTitle>
          <CardDescription>{t('Orbit::MyRhythm:Empty:Description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild><Link to="/first-orbit">{t('Orbit::MyRhythm:Empty:Action')}</Link></Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-primary">{t('Orbit::MyRhythm:Eyebrow')}</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">{t('Orbit::MyRhythm:Title')}</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">{t('Orbit::MyRhythm:Description')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild><Link to="/life-areas">{t('Orbit::MyRhythm:ManageAreas')}</Link></Button>
          <Button variant="outline" size="sm" asChild><Link to="/habits">{t('Orbit::MyRhythm:ManageActions')}</Link></Button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <SummaryCard value={rhythm.plannedOpportunitiesPerWeek} label={t(rhythm.plannedOpportunitiesPerWeek === 1 ? 'Orbit::MyRhythm:Summary:Moment' : 'Orbit::MyRhythm:Summary:Moments')} />
        <SummaryCard value={rhythm.activeHabitCount} label={t(rhythm.activeHabitCount === 1 ? 'Orbit::MyRhythm:Summary:Action' : 'Orbit::MyRhythm:Summary:Actions')} />
        <SummaryCard value={rhythm.activeLifeAreaCount} label={t(rhythm.activeLifeAreaCount === 1 ? 'Orbit::MyRhythm:Summary:Area' : 'Orbit::MyRhythm:Summary:Areas')} />
      </div>

      {rhythm.areasWithoutActiveHabitsCount > 0 ? (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
          <CircleAlert className="mt-0.5 size-5 shrink-0 text-amber-700 dark:text-amber-300" />
          <div>
            <p className="font-medium">{t('Orbit::MyRhythm:Coverage:Title')}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {t(rhythm.areasWithoutActiveHabitsCount === 1 ? 'Orbit::MyRhythm:Coverage:DescriptionOne' : 'Orbit::MyRhythm:Coverage:DescriptionMany', { count: rhythm.areasWithoutActiveHabitsCount })}
            </p>
          </div>
        </div>
      ) : null}

      {rhythm.isTruncated ? (
        <div role="status" className="rounded-xl border bg-muted/40 p-4 text-sm text-muted-foreground">
          {t('Orbit::MyRhythm:Truncated')}
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2"><CalendarDays className="size-5 text-primary" /><CardTitle>{t('Orbit::MyRhythm:WeekPreview:Title')}</CardTitle></div>
          <CardDescription>{t('Orbit::MyRhythm:WeekPreview:Description')}</CardDescription>
        </CardHeader>
        <CardContent><WeekPreview lifeAreas={rhythm.lifeAreas} firstDayOfWeek={rhythm.firstDayOfWeek} /></CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">{t('Orbit::MyRhythm:Areas:Title')}</h2>
        {rhythm.lifeAreas.map((area) => (
          <Card key={area.id}>
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <CardTitle>{area.name}</CardTitle>
                  <CardDescription>
                    {t(area.plannedOpportunitiesPerWeek === 1 ? 'Orbit::MyRhythm:Area:SummaryOne' : 'Orbit::MyRhythm:Area:SummaryMany', { count: area.plannedOpportunitiesPerWeek })}
                  </CardDescription>
                </div>
                <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
                  {t('Orbit::MyRhythm:Area:Importance', { value: area.importance })}
                </span>
              </div>
            </CardHeader>
            <CardContent>
              {area.activeHabitCount === 0 ? (
                <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-dashed p-4 sm:flex-row sm:items-center">
                  <div><p className="font-medium">{t('Orbit::MyRhythm:Area:Unprotected')}</p><p className="mt-1 text-sm text-muted-foreground">{t('Orbit::MyRhythm:Area:UnprotectedHelp')}</p></div>
                  <Button variant="outline" size="sm" asChild><a href={`/habits?lifeAreaId=${encodeURIComponent(area.id)}`}><Plus />{t('Orbit::MyRhythm:Area:AddAction')}</a></Button>
                </div>
              ) : area.habits.length === 0 ? (
                <div className="rounded-lg border bg-muted/30 p-4">
                  <p className="font-medium">{t('Orbit::MyRhythm:Area:DetailsOmitted')}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{t(area.activeHabitCount === 1 ? 'Orbit::MyRhythm:Area:DetailsOmittedHelpOne' : 'Orbit::MyRhythm:Area:DetailsOmittedHelpMany', { count: area.activeHabitCount })}</p>
                </div>
              ) : (
                <>
                  <div className="divide-y rounded-lg border">
                    {area.habits.map((habit) => (
                      <HabitPlan key={habit.id} habit={habit} firstDayOfWeek={rhythm.firstDayOfWeek} />
                    ))}
                  </div>
                  {area.activeHabitCount > area.habits.length ? (
                    <p className="mt-3 text-sm text-muted-foreground">
                      {t('Orbit::MyRhythm:Area:SomeDetailsOmitted', { shown: area.habits.length, total: area.activeHabitCount })}
                    </p>
                  ) : null}
                </>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function SummaryCard({ value, label }: { value: number; label: string }) {
  return <Card><CardContent className="p-5"><p className="text-3xl font-bold">{value}</p><p className="mt-1 text-sm text-muted-foreground">{label}</p></CardContent></Card>
}

function HabitPlan({ habit, firstDayOfWeek }: { habit: MyRhythmHabitDto; firstDayOfWeek: number }) {
  const { t } = useTranslation()
  const usual = habit.versions.find((version) => version.mode === 1)
  const smaller = habit.versions.find((version) => version.mode === 2)
  const days = orderWeekdays(firstDayOfWeek)
    .filter((day) => (habit.weekdayMask & day.bit) !== 0)
    .map((day) => t(day.longKey))
    .join(', ')

  return (
    <article className="grid gap-4 p-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div>
        <h3 className="font-semibold">{habit.name}</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          {days} · {habit.preferredTime?.slice(0, 5) ?? t('Orbit::MyRhythm:AnyTime')}
        </p>
      </div>
      <div className="space-y-2 text-sm">
        {usual ? <ActionLine label={t('Orbit::MyRhythm:UsualAction')} title={usual.title} minutes={usual.targetMinutes} /> : null}
        {smaller ? <ActionLine label={t('Orbit::MyRhythm:SmallerOption')} title={smaller.title} minutes={smaller.targetMinutes} /> : null}
      </div>
    </article>
  )
}

function ActionLine({ label, title, minutes }: { label: string; title: string; minutes: number }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-md bg-muted/50 px-3 py-2">
      <span><span className="font-medium">{label}:</span> {title}</span>
      <span className="shrink-0 text-muted-foreground">{minutes} min</span>
    </div>
  )
}
