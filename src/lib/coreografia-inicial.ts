import { randomUUID } from 'crypto'
import type { TipoPalco } from '@/types/coreografia'
import { gerarLugaresIniciais } from './core/tipos'

const DIMENSOES: Record<TipoPalco, { larguraM: number; profundidadeM: number }> = {
  italiano: { larguraM: 12, profundidadeM: 10 },
  sala: { larguraM: 8, profundidadeM: 6 },
  ginasio: { larguraM: 20, profundidadeM: 15 },
  arena: { larguraM: 15, profundidadeM: 15 },
}

const CORES = [
  '#E57373', '#F06292', '#BA68C8', '#7986CB', '#64B5F6',
  '#4DB6AC', '#81C784', '#FFD54F', '#FF8A65', '#A1887F',
  '#90A4AE', '#F48FB1', '#CE93D8', '#9FA8DA', '#80DEEA',
]

export function gerarCoreografiaInicial(params: {
  nome: string
  local: string
  turma: string
  quantidade: number
  tipoPalco: TipoPalco
}): string {
  const { nome, local, turma, quantidade, tipoPalco } = params
  const agora = Date.now()
  const { larguraM, profundidadeM } = DIMENSOES[tipoPalco]

  const elenco = Array.from({ length: quantidade }, (_, i) => ({
    id: randomUUID(),
    nome: `Bailarino ${i + 1}`,
    curto: `B${i + 1}`,
    cor: CORES[i % CORES.length]!,
  }))

  const coreografia = {
    id: randomUUID(),
    nome,
    local,
    turma,
    palco: {
      tipo: tipoPalco,
      larguraM,
      profundidadeM,
      coxias: ['esq', 'dir'],
    },
    musica: null,
    elenco,
    formacoes: [
      {
        id: randomUUID(),
        ms: 0,
        lugares: gerarLugaresIniciais(quantidade),
        gerador: { tipo: 'mao' as const },
      },
    ],
    criadaMs: agora,
    mexidaMs: agora,
  }

  return JSON.stringify({ versao: 2, coreografia })
}
