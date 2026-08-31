import { describe, expect, it, vi } from 'vitest'
import {
  createRemoteErrorDialog,
  getRemoteServiceErrorMessage,
  isHttpErrorWithStatus,
  notifyRemoteError,
  subscribeRemoteError,
} from './remoteErrors'

describe('remote error helpers', () => {
  it('extracts the ABP remote service error message', () => {
    const error = {
      response: {
        status: 403,
        data: {
          error: {
            code: 'Volo.Abp.Identity:010004',
            message:
              'There is already an organization unit with name IT.',
          },
        },
      },
    }

    expect(getRemoteServiceErrorMessage(error)).toBe(
      'There is already an organization unit with name IT.'
    )
  })

  it('falls back to validation messages when no top-level message exists', () => {
    const error = {
      response: {
        status: 400,
        data: {
          error: {
            validationErrors: [{ message: 'Display name is required.' }],
          },
        },
      },
    }

    expect(getRemoteServiceErrorMessage(error)).toBe(
      'Display name is required.'
    )
  })

  it('ignores empty top-level messages when building dialog text', () => {
    const dialog = createRemoteErrorDialog(
      {
        response: {
          status: 400,
          data: {
            error: {
              message: '',
              validationErrors: [{ message: 'Display name is required.' }],
            },
          },
        },
      },
      'An error has occurred'
    )

    expect(dialog.message).toBe('Display name is required.')
  })

  it('creates dialog data with fallback text for unknown errors', () => {
    const dialog = createRemoteErrorDialog(
      { response: { status: 500, data: {} } },
      'An error has occurred'
    )

    expect(dialog).toMatchObject({
      message: 'An error has occurred',
      status: 500,
      validationErrors: [],
    })
  })

  it('checks HTTP status on response errors', () => {
    expect(
      isHttpErrorWithStatus({ response: { status: 403 } }, [403])
    ).toBe(true)
    expect(
      isHttpErrorWithStatus({ response: { status: 500 } }, [403])
    ).toBe(false)
  })

  it('notifies subscribed modal listeners', () => {
    const listener = vi.fn()
    const unsubscribe = subscribeRemoteError(listener)

    notifyRemoteError(
      {
        response: {
          status: 403,
          data: { error: { message: 'Business rule failed.' } },
        },
      },
      'An error has occurred'
    )
    unsubscribe()

    expect(listener).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'Business rule failed.',
        status: 403,
      })
    )
  })
})
