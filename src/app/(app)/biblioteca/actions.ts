'use server'

import { revalidatePath } from 'next/cache'
import { apiFetch } from '@/lib/api'
import { gerarCoreografiaInicial } from '@/lib/coreografia-inicial'
import type { TipoPalco } from '@/types/coreografia'

type CriarInput = {
  nome: string
  local: string
  turma: string
  quantidade: number
  tipoPalco: TipoPalco
}

export async function criarCoreografia(
  data: CriarInput,
): Promise<{ erro: string } | undefined> {
  const coreoJson = gerarCoreografiaInicial(data)

  const res = await apiFetch('/coreografias', {
    method: 'POST',
    body: JSON.stringify({
      nome: data.nome.trim() || 'Nova coreografia',
      local: data.local,
      turma: data.turma,
      coreoJson,
    }),
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    return { erro: body.erro ?? 'Erro ao criar coreografia' }
  }

  revalidatePath('/biblioteca')
}

export async function apagarCoreografia(id: string): Promise<void> {
  await apiFetch(`/coreografias/${id}`, { method: 'DELETE' })
  revalidatePath('/biblioteca')
}
