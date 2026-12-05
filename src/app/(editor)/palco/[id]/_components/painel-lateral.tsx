'use client'

import { useState, useRef, useEffect } from 'react'
import type { Coreografia } from '@/lib/core/tipos'

interface Props {
  coreografia: Coreografia
  formacaoAtualIdx: number
  selectedIdxs: Set<number>
  onSelectFormacao: (idx: number) => void
  onAddFormacao: () => void
  onDeleteFormacao: (idx: number) => void
  onRenameFormacao: (idx: number, nome: string) => void
  onDuplicateFormacao: (idx: number) => void
  onReorderFormacao: (fromIdx: number, toIdx: number) => void
}

export function PainelLateral({
  coreografia,
  formacaoAtualIdx,
  selectedIdxs,
  onSelectFormacao,
  onAddFormacao,
  onDeleteFormacao,
  onRenameFormacao,
  onDuplicateFormacao,
  onReorderFormacao,
}: Props) {
  const [confirmandoIdx, setConfirmandoIdx] = useState<number | null>(null)
  const [editandoIdx, setEditandoIdx] = useState<number | null>(null)
  const [editandoNome, setEditandoNome] = useState('')
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null)
  const dragFromIdx = useRef<number | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editandoIdx !== null) inputRef.current?.focus()
  }, [editandoIdx])

  function startEdit(idx: number) {
    setEditandoNome(coreografia.formacoes[idx]?.nome ?? '')
    setEditandoIdx(idx)
  }

  function commitEdit() {
    if (editandoIdx === null) return
    onRenameFormacao(editandoIdx, editandoNome)
    setEditandoIdx(null)
  }

  return (
    <aside className="w-56 flex flex-col gap-4 py-4 overflow-y-auto border-r border-eleva2 shrink-0">
      <section>
        <div className="flex items-center justify-between px-3 mb-2">
          <span className="text-xs font-semibold text-ink2 uppercase tracking-wider">Formações</span>
          <button
            onClick={onAddFormacao}
            className="text-ink2 hover:text-ink text-xl leading-none px-1"
            title="Nova formação"
          >
            +
          </button>
        </div>

        <ul className="flex flex-col px-2">
          {coreografia.formacoes.map((f, idx) => {
            const isAtual = idx === formacaoAtualIdx
            const isEditing = editandoIdx === idx
            const isConfirming = confirmandoIdx === idx
            const isDragOver = dragOverIdx === idx && dragFromIdx.current !== idx

            return (
              <li
                key={f.id}
                draggable={!isEditing && !isConfirming}
                onDragStart={(e) => {
                  dragFromIdx.current = idx
                  e.dataTransfer.effectAllowed = 'move'
                }}
                onDragOver={(e) => {
                  e.preventDefault()
                  e.dataTransfer.dropEffect = 'move'
                  setDragOverIdx(idx)
                }}
                onDragLeave={() => setDragOverIdx(null)}
                onDrop={() => {
                  setDragOverIdx(null)
                  if (dragFromIdx.current !== null && dragFromIdx.current !== idx) {
                    onReorderFormacao(dragFromIdx.current, idx)
                  }
                  dragFromIdx.current = null
                }}
                onDragEnd={() => {
                  setDragOverIdx(null)
                  dragFromIdx.current = null
                }}
                className={`group rounded mb-0.5 transition-colors ${isDragOver ? 'ring-1 ring-amber-500/50 bg-eleva' : ''}`}
              >
                {isConfirming ? (
                  <div className="flex items-center gap-1 px-2 py-1.5 rounded bg-eleva2 text-xs">
                    <span className="flex-1 text-ink2">Apagar?</span>
                    <button
                      onClick={() => { onDeleteFormacao(idx); setConfirmandoIdx(null) }}
                      className="text-red-400 hover:text-red-300 font-medium px-1"
                    >
                      Sim
                    </button>
                    <button
                      onClick={() => setConfirmandoIdx(null)}
                      className="text-ink3 hover:text-ink2 px-1"
                    >
                      Não
                    </button>
                  </div>
                ) : isEditing ? (
                  <div className="flex items-center gap-1.5 px-2 py-1.5">
                    <span className="text-ink3 w-4 text-right text-xs shrink-0">{idx + 1}</span>
                    <input
                      ref={inputRef}
                      value={editandoNome}
                      onChange={(e) => setEditandoNome(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitEdit()
                        if (e.key === 'Escape') setEditandoIdx(null)
                      }}
                      onBlur={commitEdit}
                      placeholder={`Formação ${idx + 1}`}
                      className="flex-1 min-w-0 bg-eleva2 text-ink text-sm px-1.5 py-0.5 rounded outline-none focus:ring-1 focus:ring-amber-500/60"
                    />
                  </div>
                ) : (
                  <div
                    onClick={() => onSelectFormacao(idx)}
                    onDoubleClick={() => startEdit(idx)}
                    className={`flex items-center gap-1.5 px-2 py-1.5 rounded cursor-pointer text-sm transition-colors ${
                      isAtual ? 'bg-eleva2 text-ink' : 'text-ink2 hover:bg-eleva hover:text-ink'
                    }`}
                  >
                    <span
                      className="text-ink3 opacity-0 group-hover:opacity-60 hover:!opacity-100 shrink-0 cursor-grab active:cursor-grabbing text-base leading-none"
                      title="Arrastar para reordenar"
                    >
                      ⠿
                    </span>
                    <span className="text-ink3 w-4 text-right text-xs shrink-0">{idx + 1}</span>
                    <span className="flex-1 truncate">{f.nome || `Formação ${idx + 1}`}</span>

                    <span className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 shrink-0">
                      <button
                        onClick={(e) => { e.stopPropagation(); startEdit(idx) }}
                        className="text-ink3 hover:text-ink p-0.5 rounded"
                        title="Renomear"
                      >
                        <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M8.5 1.5l2 2L3 11H1v-2L8.5 1.5z"/>
                        </svg>
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); onDuplicateFormacao(idx) }}
                        className="text-ink3 hover:text-ink p-0.5 rounded"
                        title="Duplicar"
                      >
                        <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="4" y="4" width="7" height="7" rx="1"/>
                          <path d="M2 8V2a1 1 0 0 1 1-1h6"/>
                        </svg>
                      </button>
                      {coreografia.formacoes.length > 1 && (
                        <button
                          onClick={(e) => { e.stopPropagation(); setConfirmandoIdx(idx) }}
                          className="text-ink3 hover:text-red-400 p-0.5 rounded"
                          title="Excluir"
                        >
                          <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                            <path d="M2 2l8 8M10 2l-8 8"/>
                          </svg>
                        </button>
                      )}
                    </span>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      <section>
        <div className="px-3 mb-2">
          <span className="text-xs font-semibold text-ink2 uppercase tracking-wider">Elenco</span>
        </div>
        <ul className="flex flex-col gap-1 px-2">
          {coreografia.elenco.map((b, idx) => {
            const isSelected = selectedIdxs.has(idx)
            return (
              <li
                key={b.id}
                className={`flex items-center gap-2 px-2 py-1 rounded transition-colors ${isSelected ? 'bg-eleva2' : ''}`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 ring-2 transition-all ${isSelected ? 'ring-amber-400' : 'ring-transparent'}`}
                  style={{ backgroundColor: b.cor }}
                >
                  {b.curto}
                </span>
                <span className={`text-sm truncate ${isSelected ? 'text-ink' : 'text-ink2'}`}>{b.nome}</span>
              </li>
            )
          })}
        </ul>
      </section>
    </aside>
  )
}
