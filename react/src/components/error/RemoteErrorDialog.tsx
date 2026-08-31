import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  subscribeRemoteError,
  type RemoteErrorDialogModel,
} from '@/lib/api/remoteErrors'

export function RemoteErrorDialog() {
  const { t } = useTranslation()
  const [error, setError] = useState<RemoteErrorDialogModel | null>(null)

  useEffect(() => {
    const unsubscribe = subscribeRemoteError(setError)
    return () => {
      unsubscribe()
    }
  }, [])

  const validationErrors = error?.validationErrors.filter(
    (validationError) => validationError !== error.message
  )

  return (
    <Dialog open={error !== null} onOpenChange={(open) => !open && setError(null)}>
      <DialogContent className="max-w-xl">
        {error && (
          <>
            <DialogHeader>
              <DialogTitle>{t('AbpUi::Error')}</DialogTitle>
            </DialogHeader>

            <div className="space-y-4 text-sm">
              <p className="text-foreground">{error.message}</p>

              {validationErrors && validationErrors.length > 0 && (
                <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                  {validationErrors.map((validationError) => (
                    <li key={validationError}>{validationError}</li>
                  ))}
                </ul>
              )}

              {error.details && error.details !== error.message && (
                <p className="whitespace-pre-wrap text-muted-foreground">
                  {error.details}
                </p>
              )}
            </div>

            <DialogFooter>
              <Button onClick={() => setError(null)}>{t('AbpUi::Ok')}</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
