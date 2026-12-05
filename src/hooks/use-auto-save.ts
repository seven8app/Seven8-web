import { useEffect, useRef, useState } from 'react'

type SaveFn = (json: string) => Promise<{ erro: string } | undefined>

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'erro'

export function useAutoSave(json: string, saveFn: SaveFn, delay = 700): SaveStatus {
  const [status, setStatus] = useState<SaveStatus>('idle')
  const isMounted = useRef(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const latestJson = useRef(json)
  const latestSaveFn = useRef(saveFn)

  useEffect(() => {
    latestJson.current = json
  }, [json])

  useEffect(() => {
    latestSaveFn.current = saveFn
  }, [saveFn])

  useEffect(() => {
    // Skip initial mount — só salva quando houver mudança real
    if (!isMounted.current) {
      isMounted.current = true
      return
    }

    if (timerRef.current) clearTimeout(timerRef.current)

    timerRef.current = setTimeout(async () => {
      setStatus('saving')
      const result = await latestSaveFn.current(latestJson.current)
      setStatus(result?.erro ? 'erro' : 'saved')
    }, delay)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [json, delay])

  return status
}
