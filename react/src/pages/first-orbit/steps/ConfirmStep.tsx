import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import type { FirstOrbitStateDto, FirstOrbitStep } from '@/lib/api/firstOrbit'
import { getSelectedWeekdays } from '../firstOrbitUtils'

interface ConfirmStepProps {
  state: FirstOrbitStateDto
  onEdit: (step: FirstOrbitStep) => void
  onComplete: () => Promise<unknown>
}

export function ConfirmStep({ state, onEdit, onComplete }: ConfirmStepProps) {
  const { t } = useTranslation()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const days = getSelectedWeekdays(state.weekdayMask ?? 0)
    .map((day) => t(day.longKey))
    .join(', ')

  async function complete() {
    setIsSubmitting(true)
    setError(null)
    try {
      await onComplete()
    } catch {
      setError('Orbit::FirstOrbit:Error:Complete')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">
          {t('Orbit::FirstOrbit:Confirm:Title')}
        </h2>
        <p className="mt-2 text-muted-foreground">
          {t('Orbit::FirstOrbit:Confirm:Description')}
        </p>
      </div>

      {error ? (
        <p role="alert" className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {t(error)}
        </p>
      ) : null}

      <div className="divide-y rounded-xl border">
        <SummaryRow
          label={t('Orbit::FirstOrbit:Confirm:Focus')}
          value={`${state.lifeAreaName ?? ''} · ${state.outcome ?? ''}`}
          editLabel={t('Orbit::FirstOrbit:Confirm:EditFocus')}
          onEdit={() => onEdit(2)}
        />
        <SummaryRow
          label={t('Orbit::FirstOrbit:Confirm:Action')}
          value={`${state.habitName ?? ''} · ${state.defaultActionTitle ?? ''} · ${state.defaultTargetMinutes ?? 0} ${t('Orbit::FirstOrbit:MinutesShort')}`}
          editLabel={t('Orbit::FirstOrbit:Confirm:EditAction')}
          onEdit={() => onEdit(3)}
        />
        {state.hasFlexibleVersion ? (
          <SummaryRow
            label={t('Orbit::FirstOrbit:Confirm:HardDay')}
            value={`${state.minimumActionTitle ?? ''} · ${state.minimumTargetMinutes ?? 0} ${t('Orbit::FirstOrbit:MinutesShort')}`}
            editLabel={t('Orbit::FirstOrbit:Confirm:EditAction')}
            onEdit={() => onEdit(3)}
          />
        ) : null}
        <SummaryRow
          label={t('Orbit::FirstOrbit:Confirm:Schedule')}
          value={`${days}${state.preferredTime ? ` · ${state.preferredTime.slice(0, 5)}` : ''}`}
          editLabel={t('Orbit::FirstOrbit:Confirm:EditSchedule')}
          onEdit={() => onEdit(4)}
        />
      </div>

      <div className="rounded-xl bg-primary/5 p-4">
        <p className="font-medium">{t('Orbit::FirstOrbit:Confirm:TodayTitle')}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {t('Orbit::FirstOrbit:Confirm:TodayDescription')}
        </p>
        {state.wantsReminder ? (
          <p className="mt-2 text-xs text-muted-foreground">
            {t('Orbit::FirstOrbit:Confirm:ReminderNote')}
          </p>
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-3">
        <Button type="button" variant="outline" onClick={() => onEdit(4)} disabled={isSubmitting}>
          {t('Orbit::FirstOrbit:Back')}
        </Button>
        <Button type="button" onClick={() => void complete()} disabled={isSubmitting}>
          {isSubmitting
            ? t('Orbit::FirstOrbit:Creating')
            : t('Orbit::FirstOrbit:Confirm:Create')}
        </Button>
      </div>
    </div>
  )
}

function SummaryRow({
  label,
  value,
  editLabel,
  onEdit,
}: {
  label: string
  value: string
  editLabel: string
  onEdit: () => void
}) {
  return (
    <div className="flex items-start justify-between gap-4 p-4">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="mt-1 text-sm font-medium">{value}</p>
      </div>
      <Button type="button" variant="ghost" size="sm" onClick={onEdit} aria-label={editLabel}>
        {editLabel}
      </Button>
    </div>
  )
}
