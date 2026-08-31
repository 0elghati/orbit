import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Archive, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  archiveLifeArea,
  createLifeArea,
  getLifeAreas,
  restoreLifeArea,
  updateLifeArea,
  type LifeAreaDto,
  type LifeAreaInput,
} from '@/lib/api/lifeAreas'

const queryKey = ['orbit', 'life-areas'] as const

export function LifeAreasPage() {
  const queryClient = useQueryClient()
  const [includeArchived, setIncludeArchived] = useState(false)
  const [name, setName] = useState('')
  const [importance, setImportance] = useState(3)
  const [error, setError] = useState<string | null>(null)
  const { data = [], isLoading } = useQuery({
    queryKey: [...queryKey, includeArchived],
    queryFn: () => getLifeAreas(includeArchived),
  })
  const refresh = () => queryClient.invalidateQueries({ queryKey })
  const createMutation = useMutation({
    mutationFn: createLifeArea,
    onSuccess: () => {
      setName('')
      setError(null)
      void refresh()
    },
    onError: () => setError('That life area could not be saved. Names must be unique.'),
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim()) return
    createMutation.mutate({ name, importance, displayOrder: data.length })
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Life areas</h1>
        <p className="mt-1 text-muted-foreground">
          Name the parts of life you want Orbit to keep in balance.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add a life area</CardTitle>
          <CardDescription>Start broad. You can rename, reorder, or archive it later.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3 sm:grid-cols-[1fr_9rem_auto]" onSubmit={submit}>
            <Input aria-label="Life area name" value={name} maxLength={80} placeholder="Health, Family, Craft…" onChange={(event) => setName(event.target.value)} />
            <Input aria-label="Importance" type="number" min={1} max={5} value={importance} onChange={(event) => setImportance(Number(event.target.value))} />
            <Button disabled={createMutation.isPending || !name.trim()}>Add area</Button>
          </form>
          {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Your areas</h2>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input type="checkbox" checked={includeArchived} onChange={(event) => setIncludeArchived(event.target.checked)} />
          Show archived
        </label>
      </div>

      {isLoading ? <p className="text-muted-foreground">Loading life areas…</p> : null}
      {!isLoading && data.length === 0 ? (
        <Card><CardContent className="pt-6 text-muted-foreground">No life areas yet.</CardContent></Card>
      ) : null}
      <div className="space-y-3">
        {data.map((lifeArea) => <LifeAreaRow key={lifeArea.id} lifeArea={lifeArea} onChanged={refresh} />)}
      </div>
    </div>
  )
}

function LifeAreaRow({ lifeArea, onChanged }: { lifeArea: LifeAreaDto; onChanged: () => unknown }) {
  const [draft, setDraft] = useState<LifeAreaInput>({ name: lifeArea.name, displayOrder: lifeArea.displayOrder, importance: lifeArea.importance })
  const updateMutation = useMutation({ mutationFn: (input: LifeAreaInput) => updateLifeArea(lifeArea.id, input), onSuccess: onChanged })
  const archiveMutation = useMutation({
    mutationFn: () => lifeArea.isArchived ? restoreLifeArea(lifeArea.id) : archiveLifeArea(lifeArea.id),
    onSuccess: onChanged,
  })

  return (
    <Card className={lifeArea.isArchived ? 'opacity-65' : ''}>
      <CardContent className="grid gap-3 pt-6 sm:grid-cols-[1fr_7rem_7rem_auto_auto]">
        <Input aria-label={`Name for ${lifeArea.name}`} value={draft.name} maxLength={80} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
        <Input aria-label={`Order for ${lifeArea.name}`} type="number" min={0} value={draft.displayOrder} onChange={(event) => setDraft({ ...draft, displayOrder: Number(event.target.value) })} />
        <Input aria-label={`Importance for ${lifeArea.name}`} type="number" min={1} max={5} value={draft.importance} onChange={(event) => setDraft({ ...draft, importance: Number(event.target.value) })} />
        <Button variant="outline" disabled={updateMutation.isPending} onClick={() => updateMutation.mutate(draft)}>Save</Button>
        <Button variant="ghost" aria-label={lifeArea.isArchived ? `Restore ${lifeArea.name}` : `Archive ${lifeArea.name}`} disabled={archiveMutation.isPending} onClick={() => archiveMutation.mutate()}>
          {lifeArea.isArchived ? <RotateCcw /> : <Archive />}
        </Button>
      </CardContent>
    </Card>
  )
}
