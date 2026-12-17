import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import {
  act,
  cleanup,
  renderHook,
  waitFor,
} from '@testing-library/react'

import useApi from '../src/hooks/useApi.js'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('CloudCart useApi hook', () => {
  it('returns successful API data', async () => {
    const response = [{ id: 1, name: 'Laptop' }]
    const request = vi.fn().mockResolvedValue(response)

    const { result } = renderHook(() => useApi(request))

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.data).toEqual(response)
    expect(result.current.error).toBeNull()
    expect(request).toHaveBeenCalledTimes(1)
  })

  it('handles a rejected API request', async () => {
    const error = new Error('API unavailable')
    const request = vi.fn().mockRejectedValue(error)

    const { result } = renderHook(() => useApi(request))

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.error).toBe(error)
    expect(result.current.data).toBeNull()
  })

  it('ignores cancelled requests', async () => {
    const error = Object.assign(
      new Error('Request cancelled'),
      { code: 'REQUEST_CANCELLED' },
    )

    const request = vi.fn().mockRejectedValue(error)

    const { result } = renderHook(() => useApi(request))

    await waitFor(() => {
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.error).toBeNull()
  })

  it('retries a failed request successfully', async () => {
    const request = vi.fn()
      .mockRejectedValueOnce(new Error('Temporary failure'))
      .mockResolvedValueOnce(['Recovered'])

    const { result } = renderHook(() => useApi(request))

    await waitFor(() => {
      expect(result.current.error).not.toBeNull()
    })

    act(() => {
      result.current.retry()
    })

    await waitFor(() => {
      expect(result.current.data).toEqual(['Recovered'])
      expect(result.current.loading).toBe(false)
    })

    expect(result.current.error).toBeNull()
    expect(request).toHaveBeenCalledTimes(2)
  })

  it('aborts an active request on unmount', async () => {
    let signal
    let resolveRequest

    const request = vi.fn(({ signal: requestSignal }) => {
      signal = requestSignal

      return new Promise(resolve => {
        resolveRequest = resolve
      })
    })

    const { unmount } = renderHook(() => useApi(request))

    expect(signal.aborted).toBe(false)

    unmount()

    expect(signal.aborted).toBe(true)

    await act(async () => {
      resolveRequest(['Late response'])
    })
  })

  it('handles an unexpected error in rejection processing', async () => {
    const unexpectedError = new Error('Invalid error metadata')

    const rejection = {
      get code() {
        throw unexpectedError
      },
    }

    const request = vi.fn().mockRejectedValue(rejection)

    const { result } = renderHook(() => useApi(request))

    await waitFor(() => {
      expect(result.current.error).toBe(unexpectedError)
      expect(result.current.loading).toBe(false)
    })
  })
})
