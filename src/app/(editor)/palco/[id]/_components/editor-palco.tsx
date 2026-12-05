'use client'

import { useState, useCallback, useMemo, useRef, useEffect } from 'react'
import Link from 'next/link'
import type { Coreografia, LugarNoPalco, PontoControle } from '@/lib/core/tipos'
import { serializarCoreografia, novaFormacao } from '@/lib/core/tipos'
import { calcularLugaresNaMs, calcularFormacaoIdx } from '@/lib/core/interpolacao'
import { useAutoSave } from '@/hooks/use-auto-save'
import { usePlayback } from '@/hooks/use-playback'
import { useAudio } from '@/hooks/use-audio'
import { salvarCoreografia, fazerUploadMusica, publicarCoreografia } from '../actions'
import { Tablado } from './tablado'
import { PainelLateral } from './painel-lateral'
import { BarraDeComandos } from './barra-de-comandos'
import { ReguaDaTimeline } from './regua-da-timeline'

const STATUS_LABEL: Record<string, string> = {
  idle: '',
  saving: 'Salvando…',
  saved: 'Salvo',
  erro: 'Erro ao salvar',
}

interface Props {
  id: string
  coreografiaInicial: Coreografia
  linkPublicoInicial: string | null
}

export function EditorPalco({ id, coreografiaInicial, linkPublicoInicial }: Props) {
  const [coreografia, setCoreografia] = useState<Coreografia>(() => {
    if (coreografiaInicial.formacoes.length === 0) {
      return { ...coreografiaInicial, formacoes: [novaFormacao(coreografiaInicial.elenco)] }
    }
    return coreografiaInicial
  })
  const [formacaoAtualIdx, setFormacaoAtualIdx] = useState(0)
  const [selectedIdxs, setSelectedIdxs] = useState<Set<number>>(new Set())
  const selectedIdxsRef = useRef(selectedIdxs)
  useEffect(() => { selectedIdxsRef.current = selectedIdxs }, [selectedIdxs])

  const [trajetoiraEditando, setTrajetoiraEditando] = useState<number | null>(null)

  const { isPlaying, playMs, maxMs, play: playbackPlay, pause: playbackPause, stop: playbackStop, seek: playbackSeek } = usePlayback(coreografia.formacoes)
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

  const [linkPublico, setLinkPublico] = useState<string | null>(linkPublicoInicial)
  const [copiado, setCopiado] = useState(false)
  const [compartilhando, setCompartilhando] = useState(false)
  const [uploadandoMusica, setUploadandoMusica] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const playbackLugares = useMemo(
    () => (isPlaying || playMs > 0 ? calcularLugaresNaMs(coreografia, playMs) : undefined),
    [isPlaying, playMs, coreografia],
  )

  const coreoJson = useMemo(() => serializarCoreografia(coreografia), [coreografia])
  const saveFn = useCallback((json: string) => salvarCoreografia(id, json), [id])
  const saveStatus = useAutoSave(coreoJson, saveFn)

  const formacaoAtual = coreografia.formacoes[formacaoAtualIdx]
  const prevLugares = coreografia.formacoes[formacaoAtualIdx - 1]?.lugares
  const ghostLugares = coreografia.formacoes[formacaoAtualIdx + 1]?.lugares

  const handleSelectFormacao = useCallback((idx: number) => {
    setFormacaoAtualIdx(idx)
    setSelectedIdxs(new Set())
    setTrajetoiraEditando(null)
  }, [])

  const handleMoverBailarino = useCallback((bailarinoIdx: number, novoLugar: LugarNoPalco) => {
    setCoreografia((prev) => {
      const formacoes = prev.formacoes.map((f, i) => {
        if (i !== formacaoAtualIdx) return f
        const lugares = [...f.lugares]
        lugares[bailarinoIdx] = novoLugar
        return { ...f, lugares }
      })
      return { ...prev, formacoes }
    })
  }, [formacaoAtualIdx])

  const handleToggleSelect = useCallback((idx: number, addToSelection: boolean) => {
    setSelectedIdxs((prev) => {
      const next = addToSelection ? new Set(prev) : new Set<number>()
      if (next.has(idx)) next.delete(idx)
      else next.add(idx)
      return next
    })
  }, [])

  const handleClearSelection = useCallback(() => {
    setSelectedIdxs(new Set())
    setTrajetoiraEditando(null)
  }, [])

  const handleToggleTrajetoria = useCallback((bailarinoIdx: number) => {
    setTrajetoiraEditando((prev) => (prev === bailarinoIdx ? null : bailarinoIdx))
  }, [])

  const handleSetTrajetoria = useCallback((bailarinoIdx: number, pontos: PontoControle[]) => {
    setCoreografia((prev) => {
      const formacoes = prev.formacoes.map((f, i) => {
        if (i !== formacaoAtualIdx) return f
        const caminhos = [...(f.caminhos ?? [])]
        while (caminhos.length <= bailarinoIdx) caminhos.push(null)
        caminhos[bailarinoIdx] = pontos.length > 0 ? pontos : null
        return { ...f, caminhos }
      })
      return { ...prev, formacoes }
    })
  }, [formacaoAtualIdx])

  const handleRemoverTrajetoria = useCallback((bailarinoIdx: number) => {
    setCoreografia((prev) => {
      const formacoes = prev.formacoes.map((f, i) => {
        if (i !== formacaoAtualIdx) return f
        const caminhos = [...(f.caminhos ?? [])]
        if (bailarinoIdx < caminhos.length) caminhos[bailarinoIdx] = null
        return { ...f, caminhos }
      })
      return { ...prev, formacoes }
    })
    setTrajetoiraEditando(null)
  }, [formacaoAtualIdx])

  const handleChangeCor = useCallback((cor: string) => {
    const idxs = selectedIdxsRef.current
    setCoreografia((prev) => ({
      ...prev,
      elenco: prev.elenco.map((b, i) => (idxs.has(i) ? { ...b, cor } : b)),
    }))
  }, [])

  const handleRenomearBailarino = useCallback((idx: number, nome: string, curto: string) => {
    setCoreografia((prev) => ({
      ...prev,
      elenco: prev.elenco.map((b, i) => (i === idx ? { ...b, nome, curto } : b)),
    }))
  }, [])

  const handleExcluirBailarinos = useCallback(() => {
    const idxs = [...selectedIdxsRef.current].sort((a, b) => b - a)
    setCoreografia((prev) => {
      let elenco = [...prev.elenco]
      let formacoes = prev.formacoes
      for (const idx of idxs) {
        elenco = elenco.filter((_, i) => i !== idx)
        formacoes = formacoes.map((f) => ({
          ...f,
          lugares: f.lugares.filter((_, i) => i !== idx),
        }))
      }
      return { ...prev, elenco, formacoes }
    })
    setSelectedIdxs(new Set())
  }, [])

  const handleSetMs = useCallback((idx: number, ms: number) => {
    setCoreografia((prev) => ({
      ...prev,
      formacoes: prev.formacoes.map((f, i) => (i === idx ? { ...f, ms } : f)),
    }))
  }, [])

  const handleAddFormacao = useCallback(() => {
    setCoreografia((prev) => {
      const ultima = prev.formacoes[prev.formacoes.length - 1]
      const novoMs = (ultima?.ms ?? 0) + 2000
      const nova = { ...novaFormacao(prev.elenco, ultima?.lugares), ms: novoMs }
      return { ...prev, formacoes: [...prev.formacoes, nova] }
    })
    setFormacaoAtualIdx((prev) => prev + 1)
    setSelectedIdxs(new Set())
    setTrajetoiraEditando(null)
  }, [])

  const handleDeleteFormacao = useCallback((idx: number) => {
    setCoreografia((prev) => {
      if (prev.formacoes.length <= 1) return prev
      return { ...prev, formacoes: prev.formacoes.filter((_, i) => i !== idx) }
    })
    setFormacaoAtualIdx((prev) => (prev >= idx && prev > 0 ? prev - 1 : prev))
    setSelectedIdxs(new Set())
  }, [])

  const handleRenameFormacao = useCallback((idx: number, nome: string) => {
    setCoreografia((prev) => ({
      ...prev,
      formacoes: prev.formacoes.map((f, i) =>
        i === idx ? { ...f, nome: nome.trim() || undefined } : f
      ),
    }))
  }, [])

  const handleDuplicateFormacao = useCallback((idx: number) => {
    setCoreografia((prev) => {
      const original = prev.formacoes[idx]
      if (!original) return prev
      const copia = {
        ...original,
        id: crypto.randomUUID(),
        nome: original.nome ? `${original.nome} (cópia)` : undefined,
        lugares: [...original.lugares],
      }
      const formacoes = [
        ...prev.formacoes.slice(0, idx + 1),
        copia,
        ...prev.formacoes.slice(idx + 1),
      ]
      return { ...prev, formacoes }
    })
    setFormacaoAtualIdx(idx + 1)
    setSelectedIdxs(new Set())
  }, [])

  const handleReorderFormacao = useCallback((fromIdx: number, toIdx: number) => {
    setCoreografia((prev) => {
      const formacoes = [...prev.formacoes]
      const [item] = formacoes.splice(fromIdx, 1)
      formacoes.splice(toIdx, 0, item!)
      return { ...prev, formacoes }
    })
    setFormacaoAtualIdx((prev) => {
      if (prev === fromIdx) return toIdx
      if (fromIdx < toIdx) {
        if (prev > fromIdx && prev <= toIdx) return prev - 1
      } else {
        if (prev >= toIdx && prev < fromIdx) return prev + 1
      }
      return prev
    })
  }, [])

  const handleUploadMusica = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadandoMusica(true)
    const formData = new FormData()
    formData.append('arquivo', file)
    const result = await fazerUploadMusica(id, formData)
    setUploadandoMusica(false)
    if ('erro' in result) return
    setCoreografia((prev) => ({ ...prev, musica: result }))
    if (fileInputRef.current) fileInputRef.current.value = ''
  }, [id])

  const handleRemoverMusica = useCallback(() => {
    setCoreografia((prev) => ({ ...prev, musica: null }))
  }, [])

  const handleCompartilhar = useCallback(async () => {
    setCompartilhando(true)
    let link = linkPublico
    if (!link) {
      const result = await publicarCoreografia(id)
      if ('erro' in result) { setCompartilhando(false); return }
      link = result.linkPublico
      setLinkPublico(link)
    }
    const url = `${window.location.origin}/c/${link}`
    await navigator.clipboard.writeText(url).catch(() => {})
    setCompartilhando(false)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }, [id, linkPublico])

  if (!formacaoAtual) return null

  return (
    <div
      className="flex flex-col h-screen bg-palco text-ink"
      onKeyDown={(e) => {
        if (e.key === 'Escape') handleClearSelection()
        const target = e.target as HTMLElement
        if (e.key === 'ArrowRight' && target.tagName !== 'INPUT') {
          e.preventDefault()
          setFormacaoAtualIdx((prev) => Math.min(prev + 1, coreografia.formacoes.length - 1))
          setSelectedIdxs(new Set()); setTrajetoiraEditando(null)
        }
        if (e.key === 'ArrowLeft' && target.tagName !== 'INPUT') {
          e.preventDefault()
          setFormacaoAtualIdx((prev) => Math.max(prev - 1, 0))
          setSelectedIdxs(new Set()); setTrajetoiraEditando(null)
        }
      }}
      tabIndex={-1}
    >
      <header className="flex items-center gap-3 px-4 h-12 border-b border-eleva2 shrink-0">
        <Link href="/biblioteca" className="text-ink3 hover:text-ink text-sm shrink-0">
          ← Biblioteca
        </Link>
        <span className="text-sm font-medium flex-1 truncate min-w-0">{coreografia.nome}</span>

        {/* Controles de playback */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={stop}
            className="text-ink3 hover:text-ink p-1.5 rounded hover:bg-eleva2 transition-colors"
            title="Parar (voltar ao início)"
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

        {/* Música */}
        <div className="flex items-center gap-1 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={handleUploadMusica}
          />
          {coreografia.musica ? (
            <div className="flex items-center gap-1">
              <span
                className="text-xs text-amber-400 max-w-24 truncate"
                title={coreografia.musica.nome}
              >
                {coreografia.musica.nome}
              </span>
              <button
                onClick={handleRemoverMusica}
                className="text-ink3 hover:text-ink p-1 rounded hover:bg-eleva2 transition-colors"
                title="Remover música"
              >
                <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
                  <path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            </div>
          ) : (
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadandoMusica}
              className="text-ink3 hover:text-ink p-1.5 rounded hover:bg-eleva2 transition-colors disabled:opacity-50"
              title="Adicionar música"
            >
              {uploadandoMusica ? (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" className="animate-spin">
                  <circle cx="7" cy="7" r="5" strokeDasharray="20 12"/>
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                  <path d="M5 10V4l7-1.5V9M5 10a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm7-1a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z"/>
                </svg>
              )}
            </button>
          )}
        </div>

        {/* Compartilhar */}
        <button
          onClick={handleCompartilhar}
          disabled={compartilhando}
          className="text-ink3 hover:text-ink p-1.5 rounded hover:bg-eleva2 transition-colors disabled:opacity-50 shrink-0"
          title={copiado ? 'Link copiado!' : 'Compartilhar'}
        >
          {copiado ? (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 7l3.5 3.5L12 3"/>
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="3" r="1.5"/>
              <circle cx="3" cy="7" r="1.5"/>
              <circle cx="11" cy="11" r="1.5"/>
              <path d="M4.5 6.2L9.6 3.8M4.5 7.8l5.1 2.4"/>
            </svg>
          )}
        </button>

        <span className="text-xs text-ink3 w-16 text-right shrink-0">{STATUS_LABEL[saveStatus]}</span>
      </header>

      {selectedIdxs.size > 0 && (
        <BarraDeComandos
          coreografia={coreografia}
          selectedIdxs={selectedIdxs}
          formacaoAtualIdx={formacaoAtualIdx}
          trajetoiraEditando={trajetoiraEditando}
          onChangeCor={handleChangeCor}
          onRenomear={handleRenomearBailarino}
          onExcluir={handleExcluirBailarinos}
          onToggleTrajetoria={handleToggleTrajetoria}
          onRemoverTrajetoria={handleRemoverTrajetoria}
          onClearSelection={handleClearSelection}
        />
      )}

      <div className="flex flex-1 overflow-hidden">
        <PainelLateral
          coreografia={coreografia}
          formacaoAtualIdx={formacaoAtualIdx}
          selectedIdxs={selectedIdxs}
          onSelectFormacao={handleSelectFormacao}
          onAddFormacao={handleAddFormacao}
          onDeleteFormacao={handleDeleteFormacao}
          onRenameFormacao={handleRenameFormacao}
          onDuplicateFormacao={handleDuplicateFormacao}
          onReorderFormacao={handleReorderFormacao}
        />

        <div className="flex-1 flex flex-col overflow-hidden">
          <main className="flex-1 flex items-center justify-center p-6 overflow-auto bg-chrome">
            <Tablado
              coreografia={coreografia}
              formacao={formacaoAtual}
              prevLugares={prevLugares}
              ghostLugares={ghostLugares}
              selectedIdxs={selectedIdxs}
              trajetoiraEditando={trajetoiraEditando}
              playbackLugares={playbackLugares}
              isPlaying={isPlaying}
              onMoverBailarino={handleMoverBailarino}
              onToggleSelect={handleToggleSelect}
              onClearSelection={handleClearSelection}
              onSetTrajetoria={handleSetTrajetoria}
            />
          </main>

          <ReguaDaTimeline
            formacoes={coreografia.formacoes}
            formacaoAtualIdx={formacaoAtualIdx}
            playMs={playMs}
            isPlaying={isPlaying}
            onSelectFormacao={handleSelectFormacao}
            onAddFormacao={handleAddFormacao}
            onSetMs={handleSetMs}
            onSeek={seek}
          />
        </div>
      </div>
    </div>
  )
}
