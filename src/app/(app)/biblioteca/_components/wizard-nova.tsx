'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { criarCoreografia } from '../actions'
import type { TipoPalco } from '@/types/coreografia'

const TIPOS: { tipo: TipoPalco; label: string; desc: string }[] = [
  { tipo: 'italiano', label: 'Italiano', desc: 'Palco com boca de cena' },
  { tipo: 'sala', label: 'Sala', desc: 'Sala de aula ou estúdio' },
  { tipo: 'ginasio', label: 'Ginásio', desc: 'Ginásio esportivo' },
  { tipo: 'arena', label: 'Arena', desc: 'Público em volta' },
]

export function WizardNovaCoreografia({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [nome, setNome] = useState('')
  const [local, setLocal] = useState('')
  const [turma, setTurma] = useState('')
  const [quantidade, setQuantidade] = useState(10)
  const [tipoPalco, setTipoPalco] = useState<TipoPalco>('italiano')
  const [isCreating, setIsCreating] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  async function handleCriar() {
    setIsCreating(true)
    setErro(null)
    const result = await criarCoreografia({ nome, local, turma, quantidade, tipoPalco })
    if (result?.erro) {
      setErro(result.erro)
      setIsCreating(false)
      return
    }
    onClose()
    router.refresh()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-palco/80 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative w-full max-w-md rounded-2xl border border-ink/10 bg-eleva p-8 shadow-2xl">
        {/* progress bar */}
        <div className="flex gap-1.5 mb-8">
          {([1, 2, 3] as const).map((s) => (
            <div
              key={s}
              className={`h-1 flex-1 rounded-full transition-colors ${s <= step ? 'bg-ink' : 'bg-ink/20'}`}
            />
          ))}
        </div>

        {step === 1 && (
          <div className="flex flex-col gap-5">
            <h2 className="text-lg font-semibold text-ink">Nova coreografia</h2>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-ink2">Nome</label>
              <input
                autoFocus
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && nome.trim()) setStep(2)
                }}
                placeholder="Nome da coreografia"
                className="rounded-lg border border-ink/20 bg-chrome px-4 py-3 text-ink placeholder:text-ink3 outline-none focus:border-ink/50 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-ink2">
                Local <span className="text-ink3">(opcional)</span>
              </label>
              <input
                value={local}
                onChange={(e) => setLocal(e.target.value)}
                placeholder="Ex: Escola Municipal Flores"
                className="rounded-lg border border-ink/20 bg-chrome px-4 py-3 text-ink placeholder:text-ink3 outline-none focus:border-ink/50 transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-ink2">
                Turma <span className="text-ink3">(opcional)</span>
              </label>
              <input
                value={turma}
                onChange={(e) => setTurma(e.target.value)}
                placeholder="Ex: 7º ano B"
                className="rounded-lg border border-ink/20 bg-chrome px-4 py-3 text-ink placeholder:text-ink3 outline-none focus:border-ink/50 transition-colors"
              />
            </div>

            <div className="flex gap-3 mt-1">
              <button
                onClick={onClose}
                className="flex-1 rounded-full border border-ink/20 py-3 text-sm text-ink2 hover:border-ink/40 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={() => setStep(2)}
                disabled={!nome.trim()}
                className="flex-1 rounded-full bg-ink py-3 text-sm font-medium text-palco hover:opacity-90 transition-opacity disabled:opacity-30 cursor-pointer"
              >
                Continuar
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col gap-6">
            <div>
              <h2 className="text-lg font-semibold text-ink">Elenco</h2>
              <p className="text-sm text-ink3 mt-1">
                Quantos bailarinos participam?
              </p>
            </div>

            <div className="flex items-center justify-center gap-8">
              <button
                onClick={() => setQuantidade((q) => Math.max(0, q - 1))}
                className="w-11 h-11 rounded-full border border-ink/20 text-ink2 hover:border-ink/50 hover:text-ink transition-colors text-2xl leading-none cursor-pointer"
              >
                −
              </button>
              <span className="text-5xl font-semibold text-ink w-20 text-center tabular-nums">
                {quantidade}
              </span>
              <button
                onClick={() => setQuantidade((q) => Math.min(50, q + 1))}
                className="w-11 h-11 rounded-full border border-ink/20 text-ink2 hover:border-ink/50 hover:text-ink transition-colors text-2xl leading-none cursor-pointer"
              >
                +
              </button>
            </div>

            <div className="flex gap-3 mt-1">
              <button
                onClick={() => setStep(1)}
                className="flex-1 rounded-full border border-ink/20 py-3 text-sm text-ink2 hover:border-ink/40 transition-colors cursor-pointer"
              >
                Voltar
              </button>
              <button
                onClick={() => setStep(3)}
                className="flex-1 rounded-full bg-ink py-3 text-sm font-medium text-palco hover:opacity-90 transition-opacity cursor-pointer"
              >
                Continuar
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="flex flex-col gap-5">
            <div>
              <h2 className="text-lg font-semibold text-ink">Palco</h2>
              <p className="text-sm text-ink3 mt-1">Qual é o tipo do seu palco?</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {TIPOS.map(({ tipo, label, desc }) => (
                <button
                  key={tipo}
                  onClick={() => setTipoPalco(tipo)}
                  className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                    tipoPalco === tipo
                      ? 'border-ink/50 bg-eleva2'
                      : 'border-ink/10 hover:border-ink/30'
                  }`}
                >
                  <p className="text-sm font-medium text-ink">{label}</p>
                  <p className="text-xs text-ink3 mt-0.5">{desc}</p>
                </button>
              ))}
            </div>

            {erro && (
              <p className="rounded-lg border border-red-800/50 bg-red-900/20 px-4 py-3 text-sm text-red-400">
                {erro}
              </p>
            )}

            <div className="flex gap-3 mt-1">
              <button
                onClick={() => setStep(2)}
                className="flex-1 rounded-full border border-ink/20 py-3 text-sm text-ink2 hover:border-ink/40 transition-colors cursor-pointer"
              >
                Voltar
              </button>
              <button
                onClick={handleCriar}
                disabled={isCreating}
                className="flex-1 rounded-full bg-ink py-3 text-sm font-medium text-palco hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
              >
                {isCreating ? 'Criando…' : 'Criar'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
