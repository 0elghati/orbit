import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { Check, Compass, RefreshCw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  completeFirstOrbit,
  firstOrbitQueryKey,
  getFirstOrbit,
  saveFirstOrbitAction,
  saveFirstOrbitFocus,
  saveFirstOrbitPreferences,
  saveFirstOrbitSchedule,
  type CompleteFirstOrbitInput,
  type FirstOrbitStateDto,
  type FirstOrbitStep,
} from '@/lib/api/firstOrbit'
import { ActionStep } from './steps/ActionStep'
import { ConfirmStep } from './steps/ConfirmStep'
import { FocusStep } from './steps/FocusStep'
import { PreferencesStep } from './steps/PreferencesStep'
import { ScheduleStep } from './steps/ScheduleStep'
import { getLocalDateInTimeZone } from './firstOrbitUtils'

const progressSteps: Array<{ step: FirstOrbitStep; key: string }> = [
  { step: 1, key: 'Orbit::FirstOrbit:Progress:Basics' },
  { step: 2, key: 'Orbit::FirstOrbit:Progress:Focus' },
  { step: 3, key: 'Orbit::FirstOrbit:Progress:Action' },
  { step: 4, key: 'Orbit::FirstOrbit:Progress:Schedule' },
  { step: 5, key: 'Orbit::FirstOrbit:Progress:Review' },
]

export function FirstOrbitPage() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [viewStep, setViewStep] = useState<FirstOrbitStep | null>(null)
  const [continueExistingPlan, setContinueExistingPlan] = useState(false)
  const completionCommand = useRef<CompleteFirstOrbitInput | null>(null)
  const stateQuery = useQuery({
    queryKey: firstOrbitQueryKey,
    queryFn: getFirstOrbit,
  })

  function acceptSavedState(state: FirstOrbitStateDto) {
    completionCommand.current = null
    queryClient.setQueryData(firstOrbitQueryKey, state)
    setViewStep(state.currentStep)
  }

  const preferencesMutation = useMutation({
    mutationFn: saveFirstOrbitPreferences,
    onSuccess: acceptSavedState,
    onError: () => undefined,
  })
  const focusMutation = useMutation({
    mutationFn: saveFirstOrbitFocus,
    onSuccess: acceptSavedState,
    onError: () => undefined,
  })
  const actionMutation = useMutation({
    mutationFn: saveFirstOrbitAction,
    onSuccess: acceptSavedState,
    onError: () => undefined,
  })
  const scheduleMutation = useMutation({
    mutationFn: saveFirstOrbitSchedule,
    onSuccess: acceptSavedState,
    onError: () => undefined,
  })
  const completeMutation = useMutation({
    mutationFn: completeFirstOrbit,
    onSuccess: (state) => {
      queryClient.setQueryData(firstOrbitQueryKey, state)
      setViewStep(state.currentStep)
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: ['orbit', 'life-areas'] }),
        queryClient.invalidateQueries({ queryKey: ['orbit', 'habits'] }),
      ])
    },
    onError: () => undefined,
  })

  if (stateQuery.isPending) {
    return <FirstOrbitStatusCard message={t('Orbit::FirstOrbit:Loading')} />
  }

  if (stateQuery.isError || !stateQuery.data) {
    return (
      <FirstOrbitStatusCard
        message={t('Orbit::FirstOrbit:Error:Load')}
        action={(
          <Button variant="outline" onClick={() => void stateQuery.refetch()}>
            <RefreshCw />
            {t('Orbit::FirstOrbit:TryAgain')}
          </Button>
        )}
      />
    )
  }

  const state = stateQuery.data

  if (state.status === 2 || state.currentStep === 6) {
    return <FirstOrbitReady />
  }

  if (state.hasExistingPlan && state.status === 0 && !continueExistingPlan) {
    return (
      <ExistingPlanChoice onContinue={() => setContinueExistingPlan(true)} />
    )
  }

  const activeStep = viewStep ?? state.currentStep

  function goBack() {
    setViewStep(Math.max(1, activeStep - 1) as FirstOrbitStep)
  }

  async function complete() {
    const localDate = getLocalDateInTimeZone(state.timeZoneId ?? 'UTC')

    if (!completionCommand.current) {
      completionCommand.current = {
        clientMutationId: globalThis.crypto.randomUUID(),
        localDate,
      }
    }
    await completeMutation.mutateAsync(completionCommand.current)
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5 py-2 sm:py-6">
      <div className="text-center">
        <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Compass className="size-5" />
        </div>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">
          {t('Orbit::FirstOrbit:Title')}
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-muted-foreground">
          {t('Orbit::FirstOrbit:Description')}
        </p>
      </div>

      <ProgressSteps activeStep={activeStep} reachedStep={state.currentStep} />

      <Card>
        <CardContent className="p-6 sm:p-8">
          {activeStep === 1 ? (
            <PreferencesStep
              state={state}
              onSave={(input) => preferencesMutation.mutateAsync(input)}
            />
          ) : null}
          {activeStep === 2 ? (
            <FocusStep
              state={state}
              onBack={goBack}
              onSave={(input) => focusMutation.mutateAsync(input)}
            />
          ) : null}
          {activeStep === 3 ? (
            <ActionStep
              state={state}
              onBack={goBack}
              onSave={(input) => actionMutation.mutateAsync(input)}
            />
          ) : null}
          {activeStep === 4 ? (
            <ScheduleStep
              state={state}
              onBack={goBack}
              onSave={(input) => scheduleMutation.mutateAsync(input)}
            />
          ) : null}
          {activeStep === 5 ? (
            <ConfirmStep
              state={state}
              onEdit={setViewStep}
              onComplete={complete}
            />
          ) : null}
        </CardContent>
      </Card>

      <p className="text-center text-xs text-muted-foreground">
        {t('Orbit::FirstOrbit:SavedAutomatically')}
      </p>
    </div>
  )
}

function ProgressSteps({ activeStep, reachedStep }: { activeStep: FirstOrbitStep; reachedStep: FirstOrbitStep }) {
  const { t } = useTranslation()
  return (
    <ol
      aria-label={t('Orbit::FirstOrbit:Progress:Label')}
      className="grid grid-cols-5 gap-1 rounded-xl border bg-card p-2 shadow-sm"
    >
      {progressSteps.map(({ step, key }) => {
        const reached = step <= reachedStep
        const active = step === activeStep
        return (
          <li
            key={step}
            aria-current={active ? 'step' : undefined}
            className="min-w-0 text-center"
          >
            <div
              className={`mx-auto flex size-7 items-center justify-center rounded-full text-xs font-semibold ${
                active
                  ? 'bg-primary text-primary-foreground'
                  : reached
                    ? 'bg-primary/15 text-primary'
                    : 'bg-muted text-muted-foreground'
              }`}
            >
              {reached && !active ? <Check className="size-3.5" /> : step}
            </div>
            <span className="mt-1 hidden truncate text-[0.7rem] text-muted-foreground sm:block">
              {t(key)}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

function FirstOrbitStatusCard({ message, action }: { message: string; action?: React.ReactNode }) {
  return (
    <Card className="mx-auto mt-12 max-w-lg">
      <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
        <p className="text-muted-foreground">{message}</p>
        {action}
      </CardContent>
    </Card>
  )
}

function FirstOrbitReady() {
  const { t } = useTranslation()
  return (
    <Card className="mx-auto mt-12 max-w-xl text-center">
      <CardHeader>
        <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
          <Check className="size-6" />
        </div>
        <CardTitle className="text-2xl">{t('Orbit::FirstOrbit:Ready:Title')}</CardTitle>
        <CardDescription>{t('Orbit::FirstOrbit:Ready:Description')}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild>
          <Link to="/">{t('Orbit::FirstOrbit:Ready:OpenToday')}</Link>
        </Button>
      </CardContent>
    </Card>
  )
}

function ExistingPlanChoice({ onContinue }: { onContinue: () => void }) {
  const { t } = useTranslation()
  return (
    <Card className="mx-auto mt-12 max-w-xl">
      <CardHeader>
        <CardTitle>{t('Orbit::FirstOrbit:Existing:Title')}</CardTitle>
        <CardDescription>{t('Orbit::FirstOrbit:Existing:Description')}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onContinue}>
          {t('Orbit::FirstOrbit:Existing:AddAnother')}
        </Button>
        <Button asChild>
          <Link to="/">{t('Orbit::FirstOrbit:Ready:OpenToday')}</Link>
        </Button>
      </CardContent>
    </Card>
  )
}
