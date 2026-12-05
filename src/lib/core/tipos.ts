export type TipoDePalco = 'italiano' | 'sala' | 'ginasio' | 'arena'
export type Lado = 'esq' | 'dir' | 'fundo'

export type LugarNoPalco = { tipo: 'palco'; x: number; y: number }
export type LugarNaCoxia = { tipo: 'coxia'; lado: Lado; pos: number; fora?: number }
export type Lugar = LugarNoPalco | LugarNaCoxia

export interface Palco {
  tipo: TipoDePalco
  larguraM: number
  profundidadeM: number
  coxias: Lado[]
  forma?: 'teatro' | 'teatro-curvo'
  frente?: number
  linhas?: number
  colunas?: number
  cortinas?: number
}

export interface Bailarino {
  id: string
  nome: string
  curto: string
  cor: string
  siglaFixa?: boolean
}

export type Gerador =
  | { tipo: 'mao' }
  | { tipo: 'traco'; caminho: { x: number; y: number }[]; livre?: boolean }
  | { tipo: 'preset'; qual: string }

export type PontoControle = { x: number; y: number }

export interface Quadro {
  ms: number
  andarMs?: number
  lugares: Lugar[]
  caminhos?: (PontoControle[] | null | undefined)[]
}

export interface Formacao extends Quadro {
  id: string
  nome?: string
  observacao?: string
  seguraMs?: number
  gerador: Gerador
  ordem?: number[]
}

export interface Musica {
  url: string
  nome: string
  duracaoMs?: number
}

export interface Coreografia {
  id: string
  nome: string
  local: string
  turma: string
  palco: Palco
  musica: Musica | null
  elenco: Bailarino[]
  formacoes: Formacao[]
  criadaMs: number
  mexidaMs: number
}

export function parseCoreografiaJson(json: string): Coreografia | null {
  try {
    const parsed = JSON.parse(json)
    return (parsed.coreografia ?? parsed) as Coreografia
  } catch {
    return null
  }
}

export function serializarCoreografia(c: Coreografia): string {
  return JSON.stringify({ versao: 2, coreografia: { ...c, mexidaMs: Date.now() } })
}

function uid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

export function gerarLugaresIniciais(quantidade: number): Lugar[] {
  if (quantidade === 0) return []
  const cols = Math.ceil(Math.sqrt(quantidade))
  const rows = Math.ceil(quantidade / cols)
  return Array.from({ length: quantidade }, (_, i) => ({
    tipo: 'palco' as const,
    x: ((i % cols) + 1) / (cols + 1),
    y: (Math.floor(i / cols) + 1) / (rows + 1),
  }))
}

export function novaFormacao(elenco: Bailarino[], lugaresAnteriores?: Lugar[]): Formacao {
  return {
    id: uid(),
    ms: 0,
    lugares: lugaresAnteriores ? [...lugaresAnteriores] : gerarLugaresIniciais(elenco.length),
    gerador: { tipo: 'mao' },
  }
}
