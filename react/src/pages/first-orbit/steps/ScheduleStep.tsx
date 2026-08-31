import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { FirstOrbitStateDto, SaveFirstOrbitScheduleInput } from '@/lib/api/firstOrbit'
import { scheduleSchema, type ScheduleFormValues } from '../firstOrbitSchemas'
import { orderWeekdays, toTimeInputValue } from '../firstOrbitUtils'

interface ScheduleStepProps {
  state: FirstOrbitStateDto
  onBack: () => void
  onSave: (input: SaveFirstOrbitScheduleInput) => Promise<unknown>
}

export function ScheduleStep({ state, onBack, onSave }: ScheduleStepProps) {
  const { t } = useTranslation()
  const initialMask = state.weekdayMask ?? 62
  const weekdays = orderWeekdays(state.firstDayOfWeek ?? 1)
  const {
    control,
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ScheduleFormValues>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: {
      weekdayMask: initialMask,
      preferredTime: toTimeInputValue(state.preferredTime),
      wantsReminder: state.wantsReminder,
    },
  })
  const weekdayMask = useWatch({ control, name: 'weekdayMask' })

  function toggleDay(bit: number) {
    setValue('weekdayMask', weekdayMask ^ bit, { shouldDirty: true, shouldValidate: true })
  }

  async function submit(values: ScheduleFormValues) {
    try {
      await onSave({
        weekdayMask: values.weekdayMask,
        preferredTime: values.preferredTime || null,
        wantsReminder: values.wantsReminder,
      })
    } catch {
      setError('root', { message: 'Orbit::FirstOrbit:Error:SaveStep' })
    }
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit(submit)}>
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">
          {t('Orbit::FirstOrbit:Schedule:Title')}
        </h2>
        <p className="mt-2 text-muted-foreground">
          {t('Orbit::FirstOrbit:Schedule:Description')}
        </p>
      </div>

      {errors.root ? (
        <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {t(errors.root.message as string)}
        </p>
      ) : null}

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">
          {t('Orbit::FirstOrbit:Schedule:Days')}
        </legend>
        <div className="flex flex-wrap gap-2">
          {weekdays.map((day) => {
            const selected = (weekdayMask & day.bit) !== 0

            return (
              <Button
                key={day.bit}
                type="button"
                size="sm"
                variant={selected ? 'default' : 'outline'}
                aria-pressed={selected}
                aria-label={t(day.longKey)}
                onClick={() => toggleDay(day.bit)}
              >
                {t(day.shortKey)}
              </Button>
            )
          })}
        </div>
        <p className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-sm text-muted-foreground">
          {t('Orbit::FirstOrbit:Schedule:StartTodayHelp')}
        </p>
      </fieldset>

      <div className="space-y-2">
        <Label htmlFor="first-orbit-preferred-time">
          {t('Orbit::FirstOrbit:Schedule:PreferredTime')}
        </Label>
        <Input
          id="first-orbit-preferred-time"
          type="time"
          className="max-w-48"
          {...register('preferredTime')}
        />
        <p className="text-sm text-muted-foreground">
          {t('Orbit::FirstOrbit:Schedule:PreferredTimeHelp')}
        </p>
      </div>

      <div className="rounded-xl border bg-muted/30 p-4">
        <Controller
          control={control}
          name="wantsReminder"
          render={({ field }) => (
            <label className="flex cursor-pointer items-start gap-3">
              <Checkbox
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
                aria-describedby="first-orbit-reminder-help"
              />
              <span>
                <span className="block font-medium">
                  {t('Orbit::FirstOrbit:Schedule:ReminderIntent')}
                </span>
                <span id="first-orbit-reminder-help" className="mt-1 block text-sm text-muted-foreground">
                  {t('Orbit::FirstOrbit:Schedule:ReminderHelp')}
                </span>
              </span>
            </label>
          )}
        />
      </div>

      <div className="flex items-center justify-between gap-3">
        <Button type="button" variant="outline" onClick={onBack} disabled={isSubmitting}>
          {t('Orbit::FirstOrbit:Back')}
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? t('Orbit::FirstOrbit:Saving')
            : t('Orbit::FirstOrbit:ReviewPlan')}
        </Button>
      </div>
    </form>
  )
}
