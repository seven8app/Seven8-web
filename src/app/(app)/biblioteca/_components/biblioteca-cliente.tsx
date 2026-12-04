'use client'

import { useState, useMemo } from 'react'
import { CardCoreografia } from './card-coreografia'
import { WizardNovaCoreografia } from './wizard-nova'
import type { Coreografia } from '@/types/coreografia'

function buscar(lista: Coreografia[], termo: string): Coreografia[] {
  const tokens = termo.toLowerCase().trim().split(/\s+/).filter(Boolean)
  if (!tokens.length) return lista
  return lista.filter((c) => {
    const texto = `${c.nome} ${c.local} ${c.turma}`.toLowerCase()
    return tokens.every((t) => texto.includes(t))
  })
}

export function BibliotecaCliente({
  coreografias,
}: {
  coreografias: Coreografia[]
}) {
  const [termoBusca, setTermoBusca] = useState('')
  const [wizardAberto, setWizardAberto] = useState(false)

  const resultado = useMemo(
    () => buscar(coreografias, termoBusca),
    [coreografias, termoBusca],
  )

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-ink">Biblioteca</h1>
        <button
          onClick={() => setWizardAberto(true)}
          className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-palco hover:opacity-90 transition-opacity cursor-pointer"
        >
          + Nova
        </button>
      </div>

      {coreografias.length > 0 && (
        <input
          type="search"
          value={termoBusca}
          onChange={(e) => setTermoBusca(e.target.value)}
          placeholder="Buscar por nome, local ou turma…"
          className="mb-6 w-full rounded-lg border border-ink/20 bg-chrome px-4 py-2.5 text-ink placeholder:text-ink3 outline-none focus:border-ink/50 transition-colors"
        />
      )}

      {resultado.length === 0 && termoBusca ? (
        <p className="text-center text-ink3 py-16">
          Nenhuma coreografia encontrada para &ldquo;{termoBusca}&rdquo;.
        </p>
      ) : resultado.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-28 gap-4">
          <p className="text-ink2">Nenhuma coreografia ainda.</p>
          <button
            onClick={() => setWizardAberto(true)}
            className="rounded-full border border-ink/20 px-6 py-2.5 text-sm text-ink2 hover:border-ink/50 hover:text-ink transition-colors cursor-pointer"
          >
            Criar primeira coreografia
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {resultado.map((c) => (
            <CardCoreografia key={c.id} coreografia={c} />
          ))}
        </div>
      )}

      {wizardAberto && (
        <WizardNovaCoreografia onClose={() => setWizardAberto(false)} />
      )}
    </>
  )
}
