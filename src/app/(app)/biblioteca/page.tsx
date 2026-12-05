export const instant = false

import { apiFetch } from '@/lib/api'
import { BibliotecaCliente } from './_components/biblioteca-cliente'
import type { Coreografia } from '@/types/coreografia'

export default async function BibliotecaPage() {
  const res = await apiFetch('/coreografias')
  const coreografias: Coreografia[] = res.ok ? await res.json() : []

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      <BibliotecaCliente coreografias={coreografias} />
    </main>
  )
}
