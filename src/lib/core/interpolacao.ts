import type { Coreografia, Lugar, LugarNoPalco, PontoControle } from './tipos'

function interpolarPosicao(
  from: LugarNoPalco,
  to: LugarNoPalco,
  cp: PontoControle | null,
  t: number,
): LugarNoPalco {
  if (cp) {
    const mt = 1 - t
    return {
      tipo: 'palco',
      x: mt * mt * from.x + 2 * mt * t * cp.x + t * t * to.x,
      y: mt * mt * from.y + 2 * mt * t * cp.y + t * t * to.y,
    }
  }
  return {
    tipo: 'palco',
    x: from.x + (to.x - from.x) * t,
    y: from.y + (to.y - from.y) * t,
  }
}

export function calcularFormacaoIdx(formacoes: { ms: number }[], playMs: number): number {
  let n = 0
  for (let i = formacoes.length - 1; i >= 0; i--) {
    if ((formacoes[i]?.ms ?? 0) <= playMs) { n = i; break }
  }
  return n
}

export function calcularProgressoNaFormacao(
  formacoes: { ms: number }[],
  n: number,
  playMs: number,
): number {
  const proximo = formacoes[n + 1]
  if (!proximo) return 0
  const duracao = proximo.ms - (formacoes[n]?.ms ?? 0)
  if (duracao <= 0) return 0
  return Math.max(0, Math.min(1, (playMs - (formacoes[n]?.ms ?? 0)) / duracao))
}

export function calcularLugaresNaMs(coreografia: Coreografia, playMs: number): Lugar[] {
  const { formacoes, elenco } = coreografia
  if (formacoes.length === 0 || elenco.length === 0) return []

  const n = calcularFormacaoIdx(formacoes, playMs)
  const atual = formacoes[n]!
  const proximo = formacoes[n + 1]

  if (!proximo) return [...atual.lugares]

  const duracao = proximo.ms - atual.ms
  if (duracao <= 0) return [...proximo.lugares]

  const t = Math.max(0, Math.min(1, (playMs - atual.ms) / duracao))

  return elenco.map((_, i) => {
    const from = atual.lugares[i]
    const to = proximo.lugares[i]
    if (!from || from.tipo !== 'palco' || !to || to.tipo !== 'palco') {
      return (from ?? to ?? { tipo: 'palco', x: 0.5, y: 0.5 }) as Lugar
    }
    const cp = proximo.caminhos?.[i]?.[0] ?? null
    return interpolarPosicao(from, to, cp, t)
  })
}
