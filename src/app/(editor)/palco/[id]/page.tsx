export const instant = false

import { apiFetch } from '@/lib/api'
import { parseCoreografiaJson } from '@/lib/core/tipos'
import { EditorPalco } from './_components/editor-palco'
import { notFound } from 'next/navigation'

export default async function PalcoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const res = await apiFetch(`/coreografias/${id}`)
  if (!res.ok) notFound()

  const data = await res.json()
  const coreografia = parseCoreografiaJson(data.coreoJson ?? '')
  if (!coreografia) notFound()

  return (
    <EditorPalco
      id={id}
      coreografiaInicial={coreografia}
      linkPublicoInicial={data.linkPublico ?? null}
    />
  )
}
