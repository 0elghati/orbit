import { isAxiosError } from 'axios'

export interface AbpValidationError {
  message?: string
  members?: string[]
}

export interface AbpRemoteServiceErrorInfo {
  code?: string
  message?: string
  details?: string
  validationErrors?: AbpValidationError[]
}

export interface AbpRemoteServiceErrorResponse {
  error?: AbpRemoteServiceErrorInfo
  message?: string
  details?: string
}

export interface RemoteErrorDialogModel {
  code?: string
  details?: string
  message: string
  status?: number
  validationErrors: string[]
}

type RemoteErrorListener = (error: RemoteErrorDialogModel) => void

const listeners = new Set<RemoteErrorListener>()

function getResponseData(error: unknown): unknown {
  if (isAxiosError(error)) {
    return error.response?.data
  }

  if (!error || typeof error !== 'object') {
    return undefined
  }

  return (error as { response?: { data?: unknown } }).response?.data
}

function getResponseStatus(error: unknown): number | undefined {
  if (isAxiosError(error)) {
    return error.response?.status
  }

  if (!error || typeof error !== 'object') {
    return undefined
  }

  return (error as { response?: { status?: number } }).response?.status
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

export function getRemoteServiceError(
  error: unknown
): AbpRemoteServiceErrorInfo | undefined {
  const data = getResponseData(error)
  if (!data || typeof data !== 'object') {
    return undefined
  }

  const body = data as AbpRemoteServiceErrorResponse
  if (body.error && typeof body.error === 'object') {
    return body.error
  }

  if (isNonEmptyString(body.message) || isNonEmptyString(body.details)) {
    return {
      message: body.message,
      details: body.details,
    }
  }

  return undefined
}

export function getRemoteServiceErrorMessage(error: unknown): string | undefined {
  const remoteError = getRemoteServiceError(error)
  const message = isNonEmptyString(remoteError?.message)
    ? remoteError.message
    : undefined
  const details = isNonEmptyString(remoteError?.details)
    ? remoteError.details
    : undefined
  const validationMessage = remoteError?.validationErrors
    ?.map((validationError) => validationError.message)
    .find(isNonEmptyString)

  return message ?? validationMessage ?? details
}

export function createRemoteErrorDialog(
  error: unknown,
  fallbackMessage: string
): RemoteErrorDialogModel {
  const remoteError = getRemoteServiceError(error)
  const validationErrors =
    remoteError?.validationErrors
      ?.map((validationError) => validationError.message)
      .filter(isNonEmptyString) ?? []

  const message = isNonEmptyString(remoteError?.message)
    ? remoteError.message
    : validationErrors[0] ??
      (isNonEmptyString(remoteError?.details)
        ? remoteError.details
        : fallbackMessage)

  return {
    code: remoteError?.code,
    details: remoteError?.details,
    message,
    status: getResponseStatus(error),
    validationErrors,
  }
}

export function isHttpErrorWithStatus(
  error: unknown,
  statuses: readonly number[]
): boolean {
  const status = getResponseStatus(error)
  return status !== undefined && statuses.includes(status)
}

export function subscribeRemoteError(listener: RemoteErrorListener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function notifyRemoteError(
  error: unknown,
  fallbackMessage: string
): void {
  const dialog = createRemoteErrorDialog(error, fallbackMessage)
  listeners.forEach((listener) => listener(dialog))
}
