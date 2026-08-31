import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { FirstOrbitStateDto, SaveFirstOrbitFocusInput } from '@/lib/api/firstOrbit'
import { focusSchema, type FocusFormValues } from '../firstOrbitSchemas'

interface FocusStepProps {
  state: FirstOrbitStateDto
  onBack: () => void
  onSave: (input: SaveFirstOrbitFocusInput) => Promise<unknown>
}

export function FocusStep({ state, onBack, onSave }: FocusStepProps) {
  const { t } = useTranslation()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FocusFormValues>({
    resolver: zodResolver(focusSchema),
    defaultValues: {
      lifeAreaName: state.lifeAreaName ?? '',
      outcome: state.outcome ?? '',
    },
  })

  async function submit(values: FocusFormValues) {
    try {
      await onSave({
        lifeAreaName: values.lifeAreaName.trim(),
        outcome: values.outcome.trim(),
      })
    } catch {
      setError('root', { message: 'Orbit::FirstOrbit:Error:SaveStep' })
    }
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit(submit)}>
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">
          {t('Orbit::FirstOrbit:Focus:Title')}
        </h2>
        <p className="mt-2 text-muted-foreground">
          {t('Orbit::FirstOrbit:Focus:Description')}
        </p>
      </div>

      {errors.root ? (
        <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {t(errors.root.message as string)}
        </p>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="first-orbit-life-area">
          {t('Orbit::FirstOrbit:Focus:LifeArea')}
        </Label>
        <Input
          id="first-orbit-life-area"
          maxLength={80}
          placeholder={t('Orbit::FirstOrbit:Focus:LifeAreaPlaceholder')}
          {...register('lifeAreaName')}
        />
        {errors.lifeAreaName ? (
          <p role="alert" className="text-sm text-destructive">
            {t(errors.lifeAreaName.message as string)}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="first-orbit-outcome">
          {t('Orbit::FirstOrbit:Focus:Outcome')}
        </Label>
        <Textarea
          id="first-orbit-outcome"
          maxLength={240}
          rows={3}
          placeholder={t('Orbit::FirstOrbit:Focus:OutcomePlaceholder')}
          {...register('outcome')}
        />
        <p className="text-sm text-muted-foreground">
          {t('Orbit::FirstOrbit:Focus:OutcomeHelp')}
        </p>
        {errors.outcome ? (
          <p role="alert" className="text-sm text-destructive">
            {t(errors.outcome.message as string)}
          </p>
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-3">
        <Button type="button" variant="outline" onClick={onBack} disabled={isSubmitting}>
          {t('Orbit::FirstOrbit:Back')}
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? t('Orbit::FirstOrbit:Saving')
            : t('Orbit::FirstOrbit:Continue')}
        </Button>
      </div>
    </form>
  )
}
