'use client'

import { useMemo, useCallback } from 'react'
import type { Coreografia } from '@/lib/core/tipos'
import { calcularLugaresNaMs, calcularFormacaoIdx } from '@/lib/core/interpolacao'
import { usePlayback } from '@/hooks/use-playback'
import { useAudio } from '@/hooks/use-audio'
import { Tablado } from '@/app/(editor)/palco/[id]/_components/tablado'
import { ReguaDaTimeline } from '@/app/(editor)/palco/[id]/_components/regua-da-timeline'

interface Props {
  coreografia: Coreografia
}

export function VisualizadorPublico({ coreografia }: Props) {
  const {
    isPlaying,
    playMs,
    maxMs,
    play: playbackPlay,
    pause: playbackPause,
    stop: playbackStop,
    seek: playbackSeek,
  } = usePlayback(coreografia.formacoes)

  const audio = useAudio(coreografia.musica?.url)

  const play = useCallback(() => {
    const startMs = playMs >= maxMs ? 0 : playMs
    audio.play(startMs)
    playbackPlay()
  }, [audio, playbackPlay, playMs, maxMs])

  const pause = useCallback(() => {
    audio.pause()
    playbackPause()
  }, [audio, playbackPause])

  const stop = useCallback(() => {
    audio.stop()
    playbackStop()
  }, [audio, playbackStop])

  const seek = useCallback((ms: number) => {
    audio.seek(ms)
    playbackSeek(ms)
  }, [audio, playbackSeek])

  const visualLugares = useMemo(
    () => calcularLugaresNaMs(coreografia, playMs),
    [coreografia, playMs],
  )

  const formacaoAtualIdx = useMemo(
    () => calcularFormacaoIdx(coreografia.formacoes, playMs),
    [coreografia.formacoes, playMs],
  )

  const handleSelectFormacao = useCallback((idx: number) => {
    const ms = coreografia.formacoes[idx]?.ms ?? 0
    seek(ms)
  }, [coreografia.formacoes, seek])

  const formacaoBase = coreografia.formacoes[0]
  if (!formacaoBase) return null

  return (
    <div className="flex flex-col h-screen bg-palco text-ink">
      <header className="flex items-center gap-3 px-4 h-12 border-b border-eleva2 shrink-0">
        <span className="text-sm font-medium flex-1 truncate min-w-0">{coreografia.nome}</span>

        {coreografia.musica && (
          <span className="text-xs text-amber-400 max-w-32 truncate shrink-0" title={coreografia.musica.nome}>
            {coreografia.musica.nome}
          </span>
        )}

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={stop}
            className="text-ink3 hover:text-ink p-1.5 rounded hover:bg-eleva2 transition-colors"
            title="Parar"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
              <rect x="1" y="1" width="10" height="10" rx="1"/>
            </svg>
          </button>
          <button
            onClick={isPlaying ? pause : play}
            className="text-ink hover:text-amber-400 p-1.5 rounded hover:bg-eleva2 transition-colors"
            title={isPlaying ? 'Pausar' : 'Reproduzir'}
          >
            {isPlaying ? (
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                <rect x="1.5" y="1" width="3.5" height="10" rx="1"/>
                <rect x="7" y="1" width="3.5" height="10" rx="1"/>
              </svg>
            ) : (
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                <path d="M2 1.5l9 4.5-9 4.5V1.5z"/>
              </svg>
            )}
          </button>
          <span className="text-xs text-ink3 font-mono tabular-nums w-12 text-right">
            {(playMs / 1000).toFixed(1)}s
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6 overflow-auto bg-chrome">
        <Tablado
          coreografia={coreografia}
          formacao={formacaoBase}
          selectedIdxs={new Set()}
          playbackLugares={visualLugares}
          isPlaying={isPlaying}
          readonly
        />
      </main>

      <ReguaDaTimeline
        formacoes={coreografia.formacoes}
        formacaoAtualIdx={formacaoAtualIdx}
        playMs={playMs}
        isPlaying={isPlaying}
        editable={false}
        onSelectFormacao={handleSelectFormacao}
        onSeek={seek}
      />
    </div>
  )
}
