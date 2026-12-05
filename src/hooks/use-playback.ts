import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import type { Formacao } from '@/lib/core/tipos'

export function usePlayback(formacoes: Formacao[]) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [playMs, setPlayMs] = useState(0)

  const playMsRef = useRef(0)
  const lastTimestampRef = useRef<number | null>(null)
  const rafRef = useRef<number | null>(null)

  const maxMs = useMemo(() => {
    const last = formacoes[formacoes.length - 1]
    return last ? last.ms + 3000 : 6000
  }, [formacoes])

  const maxMsRef = useRef(maxMs)
  useEffect(() => { maxMsRef.current = maxMs }, [maxMs])

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      lastTimestampRef.current = null
      return
    }

    const tick = (timestamp: number) => {
      if (lastTimestampRef.current === null) lastTimestampRef.current = timestamp
      const delta = timestamp - lastTimestampRef.current
      lastTimestampRef.current = timestamp

      playMsRef.current += delta

      if (playMsRef.current >= maxMsRef.current) {
        playMsRef.current = maxMsRef.current
        setPlayMs(maxMsRef.current)
        setIsPlaying(false)
        return
      }

      setPlayMs(playMsRef.current)
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [isPlaying])

  const play = useCallback(() => {
    if (playMsRef.current >= maxMsRef.current) {
      playMsRef.current = 0
      setPlayMs(0)
    }
    setIsPlaying(true)
  }, [])

  const pause = useCallback(() => setIsPlaying(false), [])

  const stop = useCallback(() => {
    setIsPlaying(false)
    playMsRef.current = 0
    setPlayMs(0)
  }, [])

  const seek = useCallback((ms: number) => {
    const clamped = Math.max(0, Math.min(ms, maxMsRef.current))
    playMsRef.current = clamped
    setPlayMs(clamped)
  }, [])

  return { isPlaying, playMs, maxMs, play, pause, stop, seek }
}
