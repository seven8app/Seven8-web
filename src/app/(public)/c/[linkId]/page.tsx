export const instant = false

import { notFound } from 'next/navigation'
import { parseCoreografiaJson } from '@/lib/core/tipos'
import { VisualizadorPublico } from './_components/visualizador-publico'

const BASE = process.env.API_URL ?? 'https://seven8-api.vercel.app'

export default async function PaginaPublica({ params }: { params: Promise<{ linkId: string }> }) {
  const { linkId } = await params

  const res = await fetch(`${BASE}/publico/${linkId}`, { cache: 'no-store' })
  if (!res.ok) notFound()

  const data = await res.json()
  const coreografia = parseCoreografiaJson(data.coreoJson ?? '')
  if (!coreografia) notFound()

  return <VisualizadorPublico coreografia={coreografia} />
}
