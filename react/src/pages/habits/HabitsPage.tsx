import { useMemo, useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  archiveHabit,
  createHabit,
  getHabits,
  restoreHabit,
  type HabitInput,
  type HabitVersionMode,
} from '@/lib/api/habits'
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
}

export function HabitsPage() {
  const client = useQueryClient()
  const [initialLifeAreaId] = useState(getRequestedLifeAreaId)
  const [input, setInput] = useState<HabitInput>(() => ({ ...initialInput, lifeAreaId: initialLifeAreaId }))
  const [hasSmallerOption, setHasSmallerOption] = useState(false)
  const [minimumTitle, setMinimumTitle] = useState('')
  const [minimumTargetMinutes, setMinimumTargetMinutes] = useState(10)
  const [includeArchived, setIncludeArchived] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const areasQuery = useQuery({ queryKey: ['orbit', 'life-areas', false], queryFn: () => getLifeAreas(false) })
  const habitsQuery = useQuery({ queryKey: ['orbit', 'habits', includeArchived], queryFn: () => getHabits(includeArchived) })
  const areaNames = useMemo(() => new Map((areasQuery.data ?? []).map(area => [area.id, area.name])), [areasQuery.data])
  const refresh = () => client.invalidateQueries({ queryKey: ['orbit', 'habits'] })
  const createMutation = useMutation({
    mutationFn: createHabit,
    onSuccess: () => {
      setInput({ ...initialInput, lifeAreaId: initialLifeAreaId })
      setHasSmallerOption(false)
      setMinimumTitle('')
      setMinimumTargetMinutes(10)
      setError(null)
      void refresh()
    },
    onError: () => setError('That habit could not be saved. Check the schedule and action details.'),
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!isValid) return

    const habit: HabitInput = {
      ...input,
      name: input.name.trim(),
      fullTitle: input.fullTitle.trim(),
    }
    if (hasSmallerOption) {
      habit.minimumTitle = minimumTitle.trim()
      habit.minimumTargetMinutes = minimumTargetMinutes
    }
    createMutation.mutate(habit)
  }

  const toggleDay = (bit: number) => setInput(current => ({
    ...current,
    weekdayMask: current.weekdayMask ^ bit,
  }))

  const isValid = Boolean(
    input.lifeAreaId
    && input.name.trim()
    && input.weekdayMask
    && input.fullTitle.trim()
    && input.fullTargetMinutes > 0
    && (!hasSmallerOption || (
      minimumTitle.trim()
      && minimumTargetMinutes > 0
      && minimumTargetMinutes <= input.fullTargetMinutes
    )),
  )

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Habits</h1>
        <p className="mt-1 text-muted-foreground">Choose what you want to do and when it should appear in your week.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create a habit</CardTitle>
          <CardDescription>Start with one clear action. You can add a smaller option for busy days.</CardDescription>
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
            <div className="grid gap-3 md:grid-cols-2">
              <VersionInput
                label="Default action"
                description="What will you normally do?"
                title={input.fullTitle}
                minutes={input.fullTargetMinutes}
                onTitle={fullTitle => setInput({ ...input, fullTitle })}
                onMinutes={fullTargetMinutes => setInput({ ...input, fullTargetMinutes })}
              />
              {hasSmallerOption ? (
                <VersionInput
                  label="Smaller option"
                  description="A version you can finish when time or energy is low."
                  title={minimumTitle}
                  minutes={minimumTargetMinutes}
                  onTitle={setMinimumTitle}
                  onMinutes={setMinimumTargetMinutes}
                />
              ) : null}
            </div>
            <label className="flex max-w-xl cursor-pointer items-start gap-3 rounded-lg border border-dashed p-3 text-sm">
              <input
                aria-label="Add a smaller option for busy days"
                className="mt-1"
                type="checkbox"
                checked={hasSmallerOption}
                onChange={event => setHasSmallerOption(event.target.checked)}
              />
              <span>
                <span className="block font-medium">Add a smaller option for busy days</span>
                <span className="text-muted-foreground">Keep moving even when your original plan is too much.</span>
              </span>
            </label>
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            <Button disabled={createMutation.isPending || !isValid}>Create habit</Button>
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

function getRequestedLifeAreaId() {
  if (typeof window === 'undefined') return ''
  return new URLSearchParams(window.location.search).get('lifeAreaId') ?? ''
}

function VersionInput({ label, description, title, minutes, onTitle, onMinutes }: { label: string; description: string; title: string; minutes: number; onTitle: (value: string) => void; onMinutes: (value: number) => void }) {
  return (
    <div className="space-y-2 rounded-lg border p-3">
      <h3 className="font-semibold">{label}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
      <Input aria-label={label} placeholder="What counts?" value={title} onChange={event => onTitle(event.target.value)} />
      <Input aria-label={`${label} minutes`} type="number" min={1} max={1440} value={minutes} onChange={event => onMinutes(Number(event.target.value))} />
    </div>
  )
}

const versionLabels: Record<HabitVersionMode, string> = {
  1: 'Default action',
  2: 'Smaller option',
  3: 'Restart plan',
}

function HabitCard({ habit, areaName, onChanged }: { habit: Awaited<ReturnType<typeof getHabits>>[number]; areaName: string; onChanged: () => unknown }) {
  const mutation = useMutation({ mutationFn: () => habit.isArchived ? restoreHabit(habit.id) : archiveHabit(habit.id), onSuccess: onChanged })
  return (
    <Card className={habit.isArchived ? 'opacity-60' : ''}>
      <CardHeader><CardTitle>{habit.name}</CardTitle><CardDescription>{areaName} · {habit.preferredTime?.slice(0, 5) ?? 'Any time'}</CardDescription></CardHeader>
      <CardContent className="space-y-2">
        {habit.versions.map(version => <div key={version.id} className="flex justify-between rounded-md bg-muted px-3 py-2 text-sm"><span>{versionLabels[version.mode]}: {version.title}</span><span>{version.targetMinutes} min</span></div>)}
        <Button className="mt-2" variant="outline" size="sm" onClick={() => mutation.mutate()}>{habit.isArchived ? 'Restore' : 'Archive'}</Button>
      </CardContent>
    </Card>
  )
}
