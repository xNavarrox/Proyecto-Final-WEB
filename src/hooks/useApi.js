import { useEffect, useRef, useState } from 'react'

export function useApiResource(request, path) {
  const [revision, setRevision] = useState(0)
  const [result, setResult] = useState({ data: null, error: '', path: null, revision: -1 })

  useEffect(() => {
    if (!path) return

    const controller = new AbortController()

    async function load() {
      // Si React limpia el efecto de inmediato, evita iniciar una petición que ya no se usará.
      await Promise.resolve()
      if (controller.signal.aborted) return

      try {
        const data = await request(path, { signal: controller.signal })
        if (!controller.signal.aborted) setResult({ data, error: '', path, revision })
      } catch (error) {
        if (!controller.signal.aborted) setResult({ data: null, error: error.message, path, revision })
      }
    }

    load()
    return () => controller.abort()
  }, [request, path, revision])

  const loading = Boolean(path) && (result.path !== path || result.revision !== revision)

  function updateData(update) {
    setResult((current) => {
      if (current.path !== path || current.revision !== revision || current.data === null) return current
      return { ...current, data: update(current.data) }
    })
  }

  return {
    data: result.path === path ? result.data : null,
    error: loading || result.path !== path ? '' : result.error,
    loading,
    reload: () => setRevision((value) => value + 1),
    updateData,
  }
}

export function useApiAction(request) {
  const inFlight = useRef(null)
  const [state, setState] = useState({ pending: false, error: '', message: '' })

  useEffect(() => () => inFlight.current?.abort(), [])

  function feedback(message = '', isError = false) {
    if (inFlight.current) return
    setState({ pending: false, error: isError ? message : '', message: isError ? '' : message })
  }

  async function run(path, options, onSuccess) {
    if (inFlight.current) return

    const controller = new AbortController()
    inFlight.current = controller
    setState({ pending: true, error: '', message: '' })
    try {
      const result = await request(path, { ...options, signal: controller.signal })
      if (controller.signal.aborted) return
      const message = onSuccess(result) || ''
      setState({ pending: false, error: '', message })
    } catch (error) {
      if (!controller.signal.aborted) {
        setState({ pending: false, error: error.message || 'No se pudo completar la solicitud.', message: '' })
      }
    } finally {
      inFlight.current = null
    }
  }

  return { ...state, feedback, run }
}
