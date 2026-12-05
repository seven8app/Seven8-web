import { useRef, useCallback, useEffect } from 'react'

export function useAudio(url: string | null | undefined) {
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    if (!url) {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current = null
      }
      return
    }
    const audio = new Audio(url)
    audio.preload = 'auto'
    audioRef.current = audio
    return () => {
      audio.pause()
      audioRef.current = null
    }
  }, [url])

  const play = useCallback((fromMs: number) => {
    const a = audioRef.current
    if (!a) return
    a.currentTime = fromMs / 1000
    a.play().catch(() => {})
  }, [])

  const pause = useCallback(() => {
    audioRef.current?.pause()
  }, [])

  const stop = useCallback(() => {
    const a = audioRef.current
    if (!a) return
    a.pause()
    a.currentTime = 0
  }, [])

  const seek = useCallback((ms: number) => {
    if (audioRef.current) audioRef.current.currentTime = ms / 1000
  }, [])

  return { play, pause, stop, seek }
}
