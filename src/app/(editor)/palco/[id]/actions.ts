'use server'

import { apiFetch } from '@/lib/api'
import { getAccessToken } from '@/lib/auth'
import type { Musica } from '@/lib/core/tipos'

const BASE = process.env.API_URL ?? 'https://seven8-api.vercel.app'

export async function salvarCoreografia(
  id: string,
  coreoJson: string,
): Promise<{ erro: string } | undefined> {
  const res = await apiFetch(`/coreografias/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ coreoJson }),
  })

  if (!res.ok) {
    return { erro: 'Erro ao salvar' }
  }
}

export async function fazerUploadMusica(
  id: string,
  formData: FormData,
): Promise<Musica | { erro: string }> {
  const token = await getAccessToken()
  const res = await fetch(`${BASE}/coreografias/${id}/musica`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    return { erro: body.erro ?? 'Erro ao enviar música' }
  }

  return res.json() as Promise<Musica>
}

export async function publicarCoreografia(
  id: string,
): Promise<{ linkPublico: string } | { erro: string }> {
  const res = await apiFetch(`/coreografias/${id}/publicar`, { method: 'POST' })

  if (!res.ok) {
    return { erro: 'Erro ao gerar link' }
  }

  const data = await res.json()
  return { linkPublico: data.linkPublico as string }
}
