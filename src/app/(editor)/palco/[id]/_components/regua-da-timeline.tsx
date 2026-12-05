'use client'

import { useState, useEffect, useRef } from 'react'
import type { Formacao } from '@/lib/core/tipos'
import { calcularFormacaoIdx, calcularProgressoNaFormacao } from '@/lib/core/interpolacao'

function TimecodeEdit({ ms, onSet }: { ms: number; onSet: (ms: number) => void }) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState('')

  if (editing) {
    return (
      <input
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={() => {
          const s = parseFloat(value.replace(',', '.'))
          if (!isNaN(s) && s >= 0) onSet(Math.round(s * 1000))
          setEditing(false)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
          if (e.key === 'Escape') setEditing(false)
          e.stopPropagation()
        }}
        onClick={(e) => e.stopPropagation()}
        className="w-12 text-xs bg-eleva text-ink text-right px-1 py-0.5 rounded outline-none focus:ring-1 focus:ring-amber-500/60 font-mono"
      />
    )
  }

  return (
    <button
      onClick={(e) => {
        e.stopPropagation()
        setValue((ms / 1000).toFixed(1))
        setEditing(true)
      }}
      className="text-xs text-ink3 hover:text-ink2 font-mono tabular-nums"
      title="Clique para editar o tempo"
    >
      {(ms / 1000).toFixed(1)}s
    </button>
  )
}

interface Props {
  formacoes: Formacao[]
  formacaoAtualIdx: number
  playMs?: number
  isPlaying?: boolean
  editable?: boolean
  onSelectFormacao: (idx: number) => void
  onAddFormacao?: () => void
  onSetMs?: (idx: number, ms: number) => void
  onSeek?: (ms: number) => void
}

export function ReguaDaTimeline({
  formacoes,
  formacaoAtualIdx,
  playMs,
  isPlaying,
  editable = true,
  onSelectFormacao,
  onAddFormacao,
  onSetMs,
  onSeek,
}: Props) {
  const activeRef = useRef<HTMLDivElement>(null)

  const playbackIdx = isPlaying && playMs !== undefined
    ? calcularFormacaoIdx(formacoes, playMs)
    : null

  const highlightIdx = playbackIdx ?? formacaoAtualIdx

  useEffect(() => {
    activeRef.current?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [highlightIdx])

  return (
    <div className="shrink-0 h-16 border-t border-eleva2 bg-palco flex overflow-hidden">
      {/* Blocos de formação */}
      <div className="flex overflow-x-auto flex-1 scrollbar-none">
        {formacoes.map((f, idx) => {
          const isAtual = idx === highlightIdx
          const nextMs = formacoes[idx + 1]?.ms
          const duracao = nextMs !== undefined ? nextMs - f.ms : null
          const progresso = isPlaying && playMs !== undefined && isAtual
            ? calcularProgressoNaFormacao(formacoes, idx, playMs)
            : null

          return (
            <div
              key={f.id}
              ref={isAtual ? activeRef : null}
              onClick={() => {
                onSeek?.(f.ms)
                onSelectFormacao(idx)
              }}
              className={`relative shrink-0 w-32 border-r border-eleva2 cursor-pointer flex flex-col justify-between px-3 py-2 transition-colors select-none ${
                isAtual ? 'bg-eleva2' : 'hover:bg-eleva'
              }`}
            >
              {/* Indicador de formação ativa */}
              {isAtual && (
                <div className="absolute top-0 left-0 right-0 h-0.5 bg-amber-400" />
              )}

              {/* Barra de progresso durante playback */}
              {progresso !== null && (
                <div
                  className="absolute bottom-0 left-0 h-0.5 bg-amber-400/60"
                  style={{ width: `${progresso * 100}%`, transition: 'width 50ms linear' }}
                />
              )}

              <div className="flex items-center justify-between gap-1">
                <span className="text-xs text-ink3 font-mono tabular-nums">{idx + 1}</span>
                {editable && !isPlaying && onSetMs ? (
                  <TimecodeEdit ms={f.ms} onSet={(ms) => onSetMs(idx, ms)} />
                ) : (
                  <span className="text-xs text-ink3 font-mono tabular-nums">
                    {(f.ms / 1000).toFixed(1)}s
                  </span>
                )}
              </div>

              <div className="flex items-end justify-between gap-1">
                <span className={`text-sm truncate ${isAtual ? 'text-ink' : 'text-ink2'}`}>
                  {f.nome || `Formação ${idx + 1}`}
                </span>
                {duracao !== null && duracao > 0 && (
                  <span className="text-xs text-ink3 shrink-0 font-mono tabular-nums">
                    {(duracao / 1000).toFixed(1)}s
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Botão nova formação */}
      {editable && onAddFormacao && (
        <button
          onClick={onAddFormacao}
          className="shrink-0 w-12 flex items-center justify-center text-ink2 hover:text-ink hover:bg-eleva border-l border-eleva2 text-xl transition-colors"
          title="Nova formação"
        >
          +
        </button>
      )}
    </div>
  )
}
