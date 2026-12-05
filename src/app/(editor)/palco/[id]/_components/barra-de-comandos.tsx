'use client'

import { useState, useEffect } from 'react'
import type { Coreografia } from '@/lib/core/tipos'

const PALETA = [
  '#E57373', '#F06292', '#BA68C8', '#7986CB', '#64B5F6', '#4DB6AC',
  '#81C784', '#FFD54F', '#FF8A65', '#A1887F', '#90A4AE', '#F48FB1',
  '#CE93D8', '#9FA8DA', '#80DEEA', '#4FC3F7', '#AED581', '#FFCC80',
]

type Modo = 'cor' | 'renomear' | 'confirmar' | null

interface Props {
  coreografia: Coreografia
  selectedIdxs: Set<number>
  formacaoAtualIdx: number
  trajetoiraEditando: number | null
  onChangeCor: (cor: string) => void
  onRenomear: (idx: number, nome: string, curto: string) => void
  onExcluir: () => void
  onToggleTrajetoria: (idx: number) => void
  onRemoverTrajetoria: (idx: number) => void
  onClearSelection: () => void
}

export function BarraDeComandos({
  coreografia,
  selectedIdxs,
  formacaoAtualIdx,
  trajetoiraEditando,
  onChangeCor,
  onRenomear,
  onExcluir,
  onToggleTrajetoria,
  onRemoverTrajetoria,
  onClearSelection,
}: Props) {
  const [modo, setModo] = useState<Modo>(null)
  const [renomeNome, setRenomeNome] = useState('')
  const [renomeCurto, setRenomeCurto] = useState('')

  // Resetar modo ao mudar seleção
  useEffect(() => { setModo(null) }, [selectedIdxs])

  const count = selectedIdxs.size
  const singleIdx = count === 1 ? [...selectedIdxs][0]! : null
  const singleB = singleIdx !== null ? coreografia.elenco[singleIdx] : null
  const podeEditarTrajetoria = count === 1 && formacaoAtualIdx > 0
  const trajetoiraAtiva = singleIdx !== null && trajetoiraEditando === singleIdx
  const temTrajetoria = singleIdx !== null && !!(coreografia.formacoes[formacaoAtualIdx]?.caminhos?.[singleIdx]?.length)

  function startRenomear() {
    if (!singleB || singleIdx === null) return
    setRenomeNome(singleB.nome)
    setRenomeCurto(singleB.curto)
    setModo('renomear')
  }

  function commitRenomear() {
    if (singleIdx === null) return
    const nome = renomeNome.trim()
    const curto = renomeCurto.trim().slice(0, 3).toUpperCase()
    if (nome && curto) onRenomear(singleIdx, nome, curto)
    setModo(null)
  }

  return (
    <div className="flex items-center gap-3 px-4 h-11 border-b border-eleva2 bg-eleva shrink-0 overflow-hidden">

      {/* Contexto */}
      <span className="text-sm text-ink2 shrink-0 flex items-center gap-1.5">
        {count === 1 && singleB ? (
          <>
            <span
              className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: singleB.cor }}
            />
            {singleB.nome}
          </>
        ) : (
          `${count} selecionados`
        )}
      </span>

      <span className="text-eleva2 select-none">│</span>

      {/* Modo: padrão */}
      {modo === null && (
        <div className="flex items-center gap-0.5">
          <button
            onClick={() => setModo('cor')}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded text-sm text-ink2 hover:text-ink hover:bg-eleva2 transition-colors"
          >
            <span
              className="w-3 h-3 rounded-full border border-white/20 shrink-0"
              style={{ backgroundColor: singleB?.cor ?? '#a9a398' }}
            />
            Cor
          </button>

          {count === 1 && (
            <button
              onClick={startRenomear}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded text-sm text-ink2 hover:text-ink hover:bg-eleva2 transition-colors"
            >
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8.5 1.5l2 2L3 11H1v-2L8.5 1.5z" />
              </svg>
              Renomear
            </button>
          )}

          {podeEditarTrajetoria && (
            <button
              onClick={() => singleIdx !== null && onToggleTrajetoria(singleIdx)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-sm transition-colors ${
                trajetoiraAtiva
                  ? 'text-amber-400 bg-eleva2'
                  : 'text-ink2 hover:text-ink hover:bg-eleva2'
              }`}
            >
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M1 10 Q6 2 11 6"/>
                <circle cx="6" cy="5.5" r="1.5" fill="currentColor" stroke="none"/>
              </svg>
              {trajetoiraAtiva ? 'Editando trajetória' : 'Trajetória'}
            </button>
          )}

          {trajetoiraAtiva && temTrajetoria && (
            <button
              onClick={() => singleIdx !== null && onRemoverTrajetoria(singleIdx)}
              className="flex items-center gap-1.5 px-2 py-1 rounded text-xs text-ink3 hover:text-red-400 hover:bg-eleva2 transition-colors"
              title="Remover trajetória (linha reta)"
            >
              Remover curva
            </button>
          )}

          <button
            onClick={() => setModo('confirmar')}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded text-sm text-ink3 hover:text-red-400 hover:bg-eleva2 transition-colors"
          >
            <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1.5 3h9M4.5 3V1.5h3V3M3 3l.75 7.5h4.5L9 3" />
            </svg>
            Excluir do elenco
          </button>
        </div>
      )}

      {/* Modo: paleta de cores */}
      {modo === 'cor' && (
        <div className="flex items-center gap-2">
          <div className="flex flex-wrap gap-1 max-w-xs">
            {PALETA.map((cor) => (
              <button
                key={cor}
                onClick={() => { onChangeCor(cor); setModo(null) }}
                className="w-5 h-5 rounded-full ring-1 ring-transparent hover:ring-white/50 transition-all shrink-0"
                style={{ backgroundColor: cor }}
                title={cor}
              />
            ))}
          </div>
          <button
            onClick={() => setModo(null)}
            className="text-xs text-ink3 hover:text-ink2 px-2 shrink-0"
          >
            Cancelar
          </button>
        </div>
      )}

      {/* Modo: renomear */}
      {modo === 'renomear' && (
        <div className="flex items-center gap-2">
          <input
            autoFocus
            value={renomeNome}
            onChange={(e) => setRenomeNome(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') commitRenomear(); if (e.key === 'Escape') setModo(null) }}
            placeholder="Nome completo"
            className="bg-eleva2 text-ink text-sm px-2 py-0.5 rounded outline-none focus:ring-1 focus:ring-amber-500/60 w-36"
          />
          <input
            value={renomeCurto}
            onChange={(e) => setRenomeCurto(e.target.value.toUpperCase().slice(0, 3))}
            onKeyDown={(e) => { if (e.key === 'Enter') commitRenomear(); if (e.key === 'Escape') setModo(null) }}
            placeholder="Sigla"
            className="bg-eleva2 text-ink text-sm px-2 py-0.5 rounded outline-none focus:ring-1 focus:ring-amber-500/60 w-16 font-mono"
          />
          <button
            onClick={commitRenomear}
            className="text-xs text-amber-400 hover:text-amber-300 font-medium px-1"
          >
            OK
          </button>
          <button
            onClick={() => setModo(null)}
            className="text-xs text-ink3 hover:text-ink2"
          >
            Cancelar
          </button>
        </div>
      )}

      {/* Modo: confirmar excluir */}
      {modo === 'confirmar' && (
        <div className="flex items-center gap-2">
          <span className="text-sm text-ink2">
            Excluir {count === 1 && singleB ? (
              <strong className="text-ink">{singleB.nome}</strong>
            ) : (
              <strong className="text-ink">{count} bailarinos</strong>
            )} do elenco?
          </span>
          <button
            onClick={() => { onExcluir(); setModo(null) }}
            className="text-xs text-red-400 hover:text-red-300 font-medium px-2"
          >
            Excluir
          </button>
          <button
            onClick={() => setModo(null)}
            className="text-xs text-ink3 hover:text-ink2 px-1"
          >
            Cancelar
          </button>
        </div>
      )}

      {/* Deselecionar */}
      <button
        onClick={() => { onClearSelection(); setModo(null) }}
        className="ml-auto text-ink3 hover:text-ink2 text-xs shrink-0"
        title="Deselecionar (Esc)"
      >
        ✕
      </button>
    </div>
  )
}
