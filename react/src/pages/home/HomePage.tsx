import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/lib/auth/AuthContext'
import {
  completeOccurrence,
  getLocalTodayInput,
  getToday,
  materializeToday,
  type OccurrenceCompletionDto,
  type TodayDto,
  type TodayItemDto,
} from '@/lib/api/today'
import type { HabitVersionDto } from '@/lib/api/habits'

export function HomePage() {
  const { isAuthenticated, navigateToLogin } = useAuth()
  const [today, setToday] = useState<TodayDto | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pendingOccurrenceId, setPendingOccurrenceId] = useState<string | null>(null)
  const [actionErrors, setActionErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!isAuthenticated) return
    let active = true
    const input = getLocalTodayInput()
    void materializeToday(input)
      .then(() => getToday(input))
      .then(result => { if (active) setToday(result) })
      .catch(() => { if (active) setError('Today could not be loaded. Try again in a moment.') })
    return () => { active = false }
  }, [isAuthenticated])

  async function complete(item: TodayItemDto, version: HabitVersionDto) {
    if (!today || pendingOccurrenceId) return

    setPendingOccurrenceId(item.id)
    setActionErrors(current => ({ ...current, [item.id]: '' }))
    try {
      const completion = await completeOccurrence(item.id, {
        habitVersionId: version.id,
        clientMutationId: globalThis.crypto.randomUUID(),
        completedAt: new Date().toISOString(),
        timeZoneId: today.timeZoneId,
      })
      applyCompletion(item.id, completion)
    } catch {
      setActionErrors(current => ({
        ...current,
        [item.id]: 'This action could not be recorded. Please try again.',
      }))
    } finally {
      setPendingOccurrenceId(null)
    }
  }

  function applyCompletion(occurrenceId: string, completion: OccurrenceCompletionDto) {
    setToday(current => current ? {
      ...current,
      items: current.items.map(item => item.id === occurrenceId
        ? { ...item, status: 2, completion }
        : item),
    } : current)
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-2xl py-12 text-center">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">Orbit</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">Build habits that fit real life.</h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
          Plan your week, know what matters today, and strengthen your rhythm without turning a missed day into debt.
        </p>
        <Button className="mt-7" onClick={navigateToLogin}>Sign in</Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">{today?.localDate ?? 'Today'}</p>
        <h1 className="text-3xl font-bold tracking-tight">Today</h1>
        <p className="mt-1 text-muted-foreground">One clear next action, with a smaller option only when you need it.</p>
      </div>

      {error ? <Card><CardContent className="pt-6 text-destructive">{error}</CardContent></Card> : null}
      {!error && !today ? <p className="text-muted-foreground">Preparing today…</p> : null}
      {today && today.items.length === 0 ? (
        <Card><CardContent className="pt-6"><p className="font-medium">Nothing is due.</p><p className="mt-1 text-sm text-muted-foreground">A quiet day counts too.</p></CardContent></Card>
      ) : null}
      <div className="space-y-4">
        {today?.items.map(item => (
          <Card key={item.id}>
            <CardHeader>
              <div className="flex items-start justify-between gap-4">
                <div><CardTitle>{item.habitName}</CardTitle><CardDescription>{item.lifeAreaName}</CardDescription></div>
                <span className="text-sm text-muted-foreground">{item.plannedLocalTime?.slice(0, 5) ?? 'Any time'}</span>
              </div>
            </CardHeader>
            <CardContent>
              {item.status === 2 && item.completion ? (
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4">
                  <p className="font-semibold text-emerald-700 dark:text-emerald-300">{completionLabel(item.completion.versionMode)}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{item.completion.versionTitle} · {item.completion.targetMinutes} min</p>
                </div>
              ) : (
                <TodayActions
                  item={item}
                  disabled={pendingOccurrenceId !== null}
                  pending={pendingOccurrenceId === item.id}
                  error={actionErrors[item.id]}
                  onComplete={complete}
                />
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function TodayActions({
  item,
  disabled,
  pending,
  error,
  onComplete,
}: {
  item: TodayItemDto
  disabled: boolean
  pending: boolean
  error?: string
  onComplete: (item: TodayItemDto, version: HabitVersionDto) => Promise<void>
}) {
  const full = item.versions.find(version => version.mode === 1)
  const minimum = item.versions.find(version => version.mode === 2)

  return (
    <div className="space-y-3">
      {full ? (
        <div>
          <p className="font-medium">{full.title}</p>
          <p className="text-sm text-muted-foreground">Your planned action for today.</p>
        </div>
      ) : null}
      <div className="grid gap-3 sm:grid-cols-2">
        {full ? (
          <Button disabled={disabled} onClick={() => void onComplete(item, full)}>
            {pending ? 'Recording…' : `Mark done · ${full.targetMinutes} min`}
          </Button>
        ) : null}
        {minimum ? (
          <Button variant="outline" disabled={disabled} onClick={() => void onComplete(item, minimum)}>
            Smaller option · {minimum.targetMinutes} min
          </Button>
        ) : null}
      </div>
      {minimum ? <p className="text-sm text-muted-foreground">Short on time or energy? {minimum.title} still counts.</p> : null}
      {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
    </div>
  )
}

function completionLabel(versionMode: number) {
  if (versionMode === 2) return 'Smaller option completed'
  if (versionMode === 3) return 'Recovery completed'
  return 'Done for today'
}
