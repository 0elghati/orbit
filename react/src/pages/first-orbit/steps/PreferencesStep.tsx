import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { FirstOrbitStateDto, SaveFirstOrbitPreferencesInput } from '@/lib/api/firstOrbit'
import {
  preferencesSchema,
  type PreferencesFormValues,
} from '../firstOrbitSchemas'
import { getDetectedTimeZone } from '../firstOrbitUtils'

interface PreferencesStepProps {
  state: FirstOrbitStateDto
  onSave: (input: SaveFirstOrbitPreferencesInput) => Promise<unknown>
}

export function PreferencesStep({ state, onSave }: PreferencesStepProps) {
  const { t } = useTranslation()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PreferencesFormValues>({
    resolver: zodResolver(preferencesSchema),
    defaultValues: {
      timeZoneId: state.timeZoneId ?? getDetectedTimeZone(),
      firstDayOfWeek: state.firstDayOfWeek ?? 1,
    },
  })

  async function submit(values: PreferencesFormValues) {
    try {
      await onSave({ ...values, timeZoneId: values.timeZoneId.trim() })
    } catch {
      setError('root', {
        message: 'Orbit::FirstOrbit:Error:SaveStep',
      })
    }
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit(submit)}>
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">
          {t('Orbit::FirstOrbit:Preferences:Title')}
        </h2>
        <p className="mt-2 text-muted-foreground">
          {t('Orbit::FirstOrbit:Preferences:Description')}
        </p>
      </div>

      {errors.root ? (
        <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {t(errors.root.message as string)}
        </p>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="first-orbit-time-zone">
          {t('Orbit::FirstOrbit:Preferences:TimeZone')}
        </Label>
        <Input
          id="first-orbit-time-zone"
          autoComplete="off"
          aria-describedby="first-orbit-time-zone-help"
          {...register('timeZoneId')}
        />
        <p id="first-orbit-time-zone-help" className="text-sm text-muted-foreground">
          {t('Orbit::FirstOrbit:Preferences:TimeZoneHelp')}
        </p>
        {errors.timeZoneId ? (
          <p role="alert" className="text-sm text-destructive">
            {t(errors.timeZoneId.message as string)}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="first-orbit-week-start">
          {t('Orbit::FirstOrbit:Preferences:WeekStarts')}
        </Label>
        <select
          id="first-orbit-week-start"
          className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          {...register('firstDayOfWeek', { valueAsNumber: true })}
        >
          <option value={1}>{t('Orbit::Day:Monday')}</option>
          <option value={0}>{t('Orbit::Day:Sunday')}</option>
          <option value={6}>{t('Orbit::Day:Saturday')}</option>
        </select>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? t('Orbit::FirstOrbit:Saving')
            : t('Orbit::FirstOrbit:Continue')}
        </Button>
      </div>
    </form>
  )
}
