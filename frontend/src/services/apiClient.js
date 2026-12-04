import config from '../config/env'

const DEFAULT_TIMEOUT = 10000

export class ApiError extends Error {
  constructor(message, status = null, code = 'API_ERROR') {
    super(message)

    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

async function apiRequest(endpoint, options = {}) {
  const {
    timeout = DEFAULT_TIMEOUT,
    signal,
    ...requestOptions
  } = options

  const url = `${config.apiBaseUrl}${endpoint}`

  const headers = new Headers(requestOptions.headers)

  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json')
  }

  if (
    requestOptions.body != null &&
    !headers.has('Content-Type')
  ) {
    headers.set('Content-Type', 'application/json')
  }

  const controller = new AbortController()

  let timedOut = false

  const timeoutId = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeout)

  const cancelRequest = () => controller.abort()

  if (signal?.aborted) {
    cancelRequest()
  } else {
    signal?.addEventListener('abort', cancelRequest, {
      once: true,
    })
  }

  try {
    const response = await fetch(url, {
      ...requestOptions,
      headers,
      signal: controller.signal,
    })

    if (!response.ok) {
      const errorData = await response
        .json()
        .catch(() => null)

      throw new ApiError(
        errorData?.error ||
          errorData?.message ||
          `HTTP error: ${response.status}`,
        response.status,
        'HTTP_ERROR'
      )
    }

    if (response.status === 204) {
      return null
    }

    try {
      return await response.json()
    } catch (error) {
      if (controller.signal.aborted) {
        throw error
      }

      throw new ApiError(
        'Invalid JSON response from server',
        response.status,
        'INVALID_RESPONSE'
      )
    }
  } catch (error) {
    if (timedOut) {
      throw new ApiError(
        'Request timed out. Please try again.',
        null,
        'TIMEOUT'
      )
    }

    if (controller.signal.aborted) {
      throw new ApiError(
        'Request was cancelled',
        null,
        'REQUEST_CANCELLED'
      )
    }

    if (error instanceof ApiError) {
      throw error
    }

    if (error instanceof TypeError) {
      throw new ApiError(
        'Unable to connect to the server',
        null,
        'NETWORK_ERROR'
      )
    }

    throw error
  } finally {
    clearTimeout(timeoutId)

    signal?.removeEventListener(
      'abort',
      cancelRequest
    )
  }
}

export default apiRequest