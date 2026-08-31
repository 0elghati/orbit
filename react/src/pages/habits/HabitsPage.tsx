import { useMemo, useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { archiveHabit, createHabit, getHabits, restoreHabit, type HabitInput } from '@/lib/api/habits'
import { getLifeAreas } from '@/lib/api/lifeAreas'

const days = [
  ['Sun', 1], ['Mon', 2], ['Tue', 4], ['Wed', 8], ['Thu', 16], ['Fri', 32], ['Sat', 64],
] as const

const initialInput: HabitInput = {
  lifeAreaId: '',
  name: '',
  weekdayMask: 62,
  preferredTime: '07:30',
  fullTitle: '',
  fullTargetMinutes: 30,
  minimumTitle: '',
  minimumTargetMinutes: 10,
  restartTitle: '',
  restartTargetMinutes: 2,
}

export function HabitsPage() {
  const client = useQueryClient()
  const [input, setInput] = useState(initialInput)
  const [includeArchived, setIncludeArchived] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const areasQuery = useQuery({ queryKey: ['orbit', 'life-areas', false], queryFn: () => getLifeAreas(false) })
  const habitsQuery = useQuery({ queryKey: ['orbit', 'habits', includeArchived], queryFn: () => getHabits(includeArchived) })
  const areaNames = useMemo(() => new Map((areasQuery.data ?? []).map(area => [area.id, area.name])), [areasQuery.data])
  const refresh = () => client.invalidateQueries({ queryKey: ['orbit', 'habits'] })
  const createMutation = useMutation({
    mutationFn: createHabit,
    onSuccess: () => {
      setInput(initialInput)
      setError(null)
      void refresh()
    },
    onError: () => setError('Check the life area, cadence, and that Full ≥ Minimum ≥ Restart.'),
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!input.lifeAreaId || !input.name.trim()) return
    createMutation.mutate(input)
  }

  const toggleDay = (bit: number) => setInput(current => ({
    ...current,
    weekdayMask: current.weekdayMask ^ bit,
  }))

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Habits</h1>
        <p className="mt-1 text-muted-foreground">Plan for a strong day, a low-energy day, and the day you restart.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create a habit</CardTitle>
          <CardDescription>Every habit must have one Full, Minimum, and Restart version.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={submit}>
            <div className="grid gap-3 md:grid-cols-3">
              <select aria-label="Life area" className="h-9 rounded-md border bg-background px-3 text-sm" value={input.lifeAreaId} onChange={event => setInput({ ...input, lifeAreaId: event.target.value })}>
                <option value="">Choose a life area</option>
                {(areasQuery.data ?? []).map(area => <option key={area.id} value={area.id}>{area.name}</option>)}
              </select>
              <Input aria-label="Habit name" placeholder="Walk outside" value={input.name} onChange={event => setInput({ ...input, name: event.target.value })} />
              <Input aria-label="Preferred time" type="time" value={input.preferredTime ?? ''} onChange={event => setInput({ ...input, preferredTime: event.target.value || null })} />
            </div>
            <div className="flex flex-wrap gap-2">
              {days.map(([label, bit]) => (
                <Button key={bit} type="button" size="sm" variant={(input.weekdayMask & bit) !== 0 ? 'default' : 'outline'} onClick={() => toggleDay(bit)}>{label}</Button>
              ))}
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              <VersionInput label="Full" title={input.fullTitle} minutes={input.fullTargetMinutes} onTitle={fullTitle => setInput({ ...input, fullTitle })} onMinutes={fullTargetMinutes => setInput({ ...input, fullTargetMinutes })} />
              <VersionInput label="Minimum" title={input.minimumTitle} minutes={input.minimumTargetMinutes} onTitle={minimumTitle => setInput({ ...input, minimumTitle })} onMinutes={minimumTargetMinutes => setInput({ ...input, minimumTargetMinutes })} />
              <VersionInput label="Restart" title={input.restartTitle} minutes={input.restartTargetMinutes} onTitle={restartTitle => setInput({ ...input, restartTitle })} onMinutes={restartTargetMinutes => setInput({ ...input, restartTargetMinutes })} />
            </div>
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            <Button disabled={createMutation.isPending || input.weekdayMask === 0 || !input.lifeAreaId || !input.name.trim()}>Create habit</Button>
          </form>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Your habits</h2>
        <label className="flex items-center gap-2 text-sm text-muted-foreground"><input type="checkbox" checked={includeArchived} onChange={event => setIncludeArchived(event.target.checked)} />Show archived</label>
      </div>
      {habitsQuery.isLoading ? <p className="text-muted-foreground">Loading habits…</p> : null}
      <div className="grid gap-4 md:grid-cols-2">
        {(habitsQuery.data ?? []).map(habit => (
          <HabitCard key={habit.id} habit={habit} areaName={areaNames.get(habit.lifeAreaId) ?? 'Life area'} onChanged={refresh} />
        ))}
      </div>
    </div>
  )
}

function VersionInput({ label, title, minutes, onTitle, onMinutes }: { label: string; title: string; minutes: number; onTitle: (value: string) => void; onMinutes: (value: number) => void }) {
  return (
    <div className="space-y-2 rounded-lg border p-3">
      <h3 className="font-semibold">{label}</h3>
      <Input aria-label={`${label} action`} placeholder="What counts?" value={title} onChange={event => onTitle(event.target.value)} />
      <Input aria-label={`${label} minutes`} type="number" min={1} max={1440} value={minutes} onChange={event => onMinutes(Number(event.target.value))} />
    </div>
  )
}

function HabitCard({ habit, areaName, onChanged }: { habit: Awaited<ReturnType<typeof getHabits>>[number]; areaName: string; onChanged: () => unknown }) {
  const mutation = useMutation({ mutationFn: () => habit.isArchived ? restoreHabit(habit.id) : archiveHabit(habit.id), onSuccess: onChanged })
  return (
    <Card className={habit.isArchived ? 'opacity-60' : ''}>
      <CardHeader><CardTitle>{habit.name}</CardTitle><CardDescription>{areaName} · {habit.preferredTime?.slice(0, 5) ?? 'Any time'}</CardDescription></CardHeader>
      <CardContent className="space-y-2">
        {habit.versions.map(version => <div key={version.id} className="flex justify-between rounded-md bg-muted px-3 py-2 text-sm"><span>{['', 'Full', 'Minimum', 'Restart'][version.mode]}: {version.title}</span><span>{version.targetMinutes} min</span></div>)}
        <Button className="mt-2" variant="outline" size="sm" onClick={() => mutation.mutate()}>{habit.isArchived ? 'Restore' : 'Archive'}</Button>
      </CardContent>
    </Card>
  )
}
