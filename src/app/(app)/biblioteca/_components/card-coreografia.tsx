'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { apagarCoreografia } from '../actions'
import type { Coreografia } from '@/types/coreografia'

function formatarData(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso))
}

export function CardCoreografia({ coreografia: c }: { coreografia: Coreografia }) {
  const [confirmando, setConfirmando] = useState(false)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  function handleApagar() {
    startTransition(async () => {
      await apagarCoreografia(c.id)
      router.refresh()
    })
  }

  const subtitulo = [c.turma, c.local].filter(Boolean).join(' · ')

  return (
    <div
      className={`group relative rounded-xl border bg-eleva p-5 transition-colors ${
        confirmando
          ? 'border-red-800/50'
          : 'border-ink/10 hover:border-ink/25'
      }`}
    >
      {!confirmando ? (
        <>
          <Link href={`/palco/${c.id}`} className="block mb-4">
            <h2 className="font-medium text-ink truncate">
              {c.nome || (
                <span className="italic text-ink3">Sem nome</span>
              )}
            </h2>
            {subtitulo && (
              <p className="text-sm text-ink2 mt-0.5 truncate">{subtitulo}</p>
            )}
          </Link>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {c.musicaUrl && (
                <span className="text-xs text-ink3 border border-ink/10 rounded px-1.5 py-0.5">
                  música
                </span>
              )}
              {c.linkId && (
                <span className="text-xs text-ink3 border border-ink/10 rounded px-1.5 py-0.5">
                  link
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-ink3">{formatarData(c.mexidaEm)}</span>
              <button
                onClick={() => setConfirmando(true)}
                className="text-xs text-ink3 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
              >
                apagar
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="flex flex-col gap-3">
          <p className="text-sm text-ink">
            Apagar &ldquo;{c.nome || 'esta coreografia'}&rdquo;?
          </p>
          <p className="text-xs text-ink3">Esta ação não pode ser desfeita.</p>
          <div className="flex gap-2 mt-1">
            <button
              onClick={handleApagar}
              disabled={isPending}
              className="flex-1 rounded-lg border border-red-800/50 bg-red-900/30 py-2 text-sm text-red-400 hover:bg-red-900/50 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isPending ? 'Apagando…' : 'Sim, apagar'}
            </button>
            <button
              onClick={() => setConfirmando(false)}
              className="flex-1 rounded-lg border border-ink/20 py-2 text-sm text-ink2 hover:border-ink/40 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
