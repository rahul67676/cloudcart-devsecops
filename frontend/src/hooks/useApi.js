import { useEffect, useState } from 'react'

function useApi(requestFunction) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [requestVersion, setRequestVersion] =
    useState(0)

  useEffect(() => {
    const controller = new AbortController()

    let active = true

    async function fetchData() {
      setLoading(true)
      setError(null)

      try {
        const result = await requestFunction({
          signal: controller.signal,
        })

        if (active) {
          setData(result)
        }
      } catch (requestError) {
        if (
          active &&
          requestError.code !== 'REQUEST_CANCELLED'
        ) {
          setError(requestError)
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    fetchData().catch(requestError => {
      if (active) {
        setError(requestError)
        setLoading(false)
      }
    })

    return () => {
      active = false
      controller.abort()
    }
  }, [requestFunction, requestVersion])

  function retry() {
    setRequestVersion(version => version + 1)
  }

  return {
    data,
    loading,
    error,
    retry,
  }
}

export default useApi