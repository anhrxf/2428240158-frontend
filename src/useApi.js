import { useCallback, useEffect, useState } from 'react'
import { api } from './api'

export function useApi(path) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(Boolean(path))
  const [error, setError] = useState(null)
  const [versi, setVersi] = useState(0)

  const reload = useCallback(() => setVersi((current) => current + 1), [])

  useEffect(() => {
    let batal = false
    if (!path) {
      return () => { batal = true }
    }

    Promise.resolve()
      .then(() => {
        if (batal) return null
        setLoading(true)
        setError(null)
        return api(path)
      })
      .then((result) => { if (!batal) setData(result) })
      .catch((reason) => { if (!batal) setError(reason) })
      .finally(() => { if (!batal) setLoading(false) })

    return () => { batal = true }
  }, [path, versi])

  return { data, loading, error, reload }
}
