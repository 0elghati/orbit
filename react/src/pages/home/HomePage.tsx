import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@/lib/auth/AuthContext'
import { getLocalTodayInput, getToday, materializeToday, type TodayDto } from '@/lib/api/today'

export function HomePage() {
  const { isAuthenticated, navigateToLogin } = useAuth()
  const [today, setToday] = useState<TodayDto | null>(null)
  const [error, setError] = useState<string | null>(null)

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

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-2xl py-12 text-center">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">Orbit</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight">Build rhythm without demanding perfection.</h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
          Plan the full version, keep a minimum for hard days, and make restarting an intentional win.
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
        <p className="mt-1 text-muted-foreground">Choose the version that fits the day you actually have.</p>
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
            <CardContent className="grid gap-2 md:grid-cols-3">
              {item.versions.map(version => (
                <div key={version.id} className="rounded-lg border p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{['', 'Full', 'Minimum', 'Restart'][version.mode]}</p>
                  <p className="mt-1 font-medium">{version.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{version.targetMinutes} min</p>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
