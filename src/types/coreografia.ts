export type Coreografia = {
  id: string
  nome: string
  local: string
  turma: string
  musicaUrl: string | null
  videoUrl: string | null
  documentoUrl: string | null
  linkId: string | null
  criadaEm: string
  mexidaEm: string
  coreoJson?: string
}

export type TipoPalco = 'italiano' | 'sala' | 'ginasio' | 'arena'
