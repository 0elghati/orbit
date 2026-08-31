import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { FirstOrbitStateDto, SaveFirstOrbitActionInput } from '@/lib/api/firstOrbit'
import { actionSchema, type ActionFormValues } from '../firstOrbitSchemas'

interface ActionStepProps {
  state: FirstOrbitStateDto
  onBack: () => void
  onSave: (input: SaveFirstOrbitActionInput) => Promise<unknown>
}

export function ActionStep({ state, onBack, onSave }: ActionStepProps) {
  const { t } = useTranslation()
  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ActionFormValues>({
    resolver: zodResolver(actionSchema),
    defaultValues: {
      habitName: state.habitName ?? '',
      defaultActionTitle: state.defaultActionTitle ?? '',
      defaultTargetMinutes: state.defaultTargetMinutes ?? 20,
      hasFlexibleVersion: state.hasFlexibleVersion,
      minimumActionTitle: state.minimumActionTitle ?? '',
      minimumTargetMinutes: state.minimumTargetMinutes ?? 5,
    },
  })
  const hasFlexibleVersion = useWatch({ control, name: 'hasFlexibleVersion' })

  async function submit(values: ActionFormValues) {
    try {
      await onSave({
        habitName: values.habitName.trim(),
        defaultActionTitle: values.defaultActionTitle.trim(),
        defaultTargetMinutes: values.defaultTargetMinutes,
        hasFlexibleVersion: values.hasFlexibleVersion,
        minimumActionTitle: values.hasFlexibleVersion
          ? values.minimumActionTitle?.trim() || null
          : null,
        minimumTargetMinutes: values.hasFlexibleVersion
          ? values.minimumTargetMinutes
          : null,
      })
    } catch {
      setError('root', { message: 'Orbit::FirstOrbit:Error:SaveStep' })
    }
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit(submit)}>
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">
          {t('Orbit::FirstOrbit:Action:Title')}
        </h2>
        <p className="mt-2 text-muted-foreground">
          {t('Orbit::FirstOrbit:Action:Description')}
        </p>
      </div>

      {errors.root ? (
        <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {t(errors.root.message as string)}
        </p>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="first-orbit-habit-name">
          {t('Orbit::FirstOrbit:Action:HabitName')}
        </Label>
        <Input
          id="first-orbit-habit-name"
          maxLength={120}
          placeholder={t('Orbit::FirstOrbit:Action:HabitPlaceholder')}
          {...register('habitName')}
        />
        {errors.habitName ? (
          <p role="alert" className="text-sm text-destructive">
            {t(errors.habitName.message as string)}
          </p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_9rem]">
        <div className="space-y-2">
          <Label htmlFor="first-orbit-default-action">
            {t('Orbit::FirstOrbit:Action:DefaultAction')}
          </Label>
          <Input
            id="first-orbit-default-action"
            maxLength={120}
            placeholder={t('Orbit::FirstOrbit:Action:DefaultActionPlaceholder')}
            {...register('defaultActionTitle')}
          />
          {errors.defaultActionTitle ? (
            <p role="alert" className="text-sm text-destructive">
              {t(errors.defaultActionTitle.message as string)}
            </p>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="first-orbit-default-minutes">
            {t('Orbit::FirstOrbit:Action:Minutes')}
          </Label>
          <Input
            id="first-orbit-default-minutes"
            type="number"
            min={1}
            max={1440}
            {...register('defaultTargetMinutes', { valueAsNumber: true })}
          />
          {errors.defaultTargetMinutes ? (
            <p role="alert" className="text-sm text-destructive">
              {t(errors.defaultTargetMinutes.message as string)}
            </p>
          ) : null}
        </div>
      </div>

      <div className="rounded-xl border bg-muted/30 p-4">
        <Controller
          control={control}
          name="hasFlexibleVersion"
          render={({ field }) => (
            <label className="flex cursor-pointer items-start gap-3">
              <Checkbox
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
                aria-describedby="first-orbit-flexible-help"
              />
              <span>
                <span className="block font-medium">
                  {t('Orbit::FirstOrbit:Action:AddSmaller')}
                </span>
                <span id="first-orbit-flexible-help" className="mt-1 block text-sm text-muted-foreground">
                  {t('Orbit::FirstOrbit:Action:AddSmallerHelp')}
                </span>
              </span>
            </label>
          )}
        />

        {hasFlexibleVersion ? (
          <div className="mt-4 grid gap-4 border-t pt-4 sm:grid-cols-[1fr_9rem]">
            <div className="space-y-2">
              <Label htmlFor="first-orbit-minimum-action">
                {t('Orbit::FirstOrbit:Action:SmallerAction')}
              </Label>
              <Input
                id="first-orbit-minimum-action"
                maxLength={120}
                placeholder={t('Orbit::FirstOrbit:Action:SmallerActionPlaceholder')}
                {...register('minimumActionTitle')}
              />
              {errors.minimumActionTitle ? (
                <p role="alert" className="text-sm text-destructive">
                  {t(errors.minimumActionTitle.message as string)}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="first-orbit-minimum-minutes">
                {t('Orbit::FirstOrbit:Action:Minutes')}
              </Label>
              <Input
                id="first-orbit-minimum-minutes"
                type="number"
                min={1}
                max={1440}
                {...register('minimumTargetMinutes', {
                  setValueAs: (value) => value === '' ? null : Number(value),
                })}
              />
              {errors.minimumTargetMinutes ? (
                <p role="alert" className="text-sm text-destructive">
                  {t(errors.minimumTargetMinutes.message as string)}
                </p>
              ) : null}
            </div>
          </div>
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
