'use client'

import { useRef, useEffect, useCallback } from 'react'
import type { Coreografia, Formacao, Lugar, LugarNoPalco, PontoControle } from '@/lib/core/tipos'

const ALTURA = 400
const CASA = 40
const PISO_W = 14 * CASA    // 560
const COXIA_W = 2 * CASA    // 80
const TOTAL_W = PISO_W + 2 * COXIA_W  // 720

const COR_PISO = '#1a1815'
const COR_COXIA = '#141210'
const COR_GRID = '#252622'
const COR_BORDA = '#393a36'
const COR_AMBAR = '#f59e0b'
const RAIO = 14
const DRAG_THRESHOLD = 5
const RAIO_CP = 7   // ponto de controle da trajetória

// ─── Coordenadas ────────────────────────────────────────────────────────────

function lerCanvas(canvas: HTMLCanvasElement) {
  const rect = canvas.getBoundingClientRect()
  return { rect, scaleX: TOTAL_W / rect.width, scaleY: ALTURA / rect.height }
}

function lugarParaXY(lugar: LugarNoPalco) {
  return { cx: COXIA_W + lugar.x * PISO_W, cy: lugar.y * ALTURA }
}

function xyParaLugar(cx: number, cy: number): LugarNoPalco {
  return {
    tipo: 'palco',
    x: Math.max(0, Math.min(1, (cx - COXIA_W) / PISO_W)),
    y: Math.max(0, Math.min(1, cy / ALTURA)),
  }
}

function normParaCanvas(p: PontoControle) {
  return { x: COXIA_W + p.x * PISO_W, y: p.y * ALTURA }
}

function canvasParaNorm(x: number, y: number): PontoControle {
  return {
    x: Math.max(0, Math.min(1, (x - COXIA_W) / PISO_W)),
    y: Math.max(0, Math.min(1, y / ALTURA)),
  }
}

function hitTest(lugar: Lugar, cx: number, cy: number): boolean {
  if (lugar.tipo !== 'palco') return false
  const p = lugarParaXY(lugar)
  return (p.cx - cx) ** 2 + (p.cy - cy) ** 2 <= (RAIO + 4) ** 2
}

function hitTestXY(x: number, y: number, mx: number, my: number, r: number): boolean {
  return (x - mx) ** 2 + (y - my) ** 2 <= r ** 2
}

// ─── Desenho de trajetória ───────────────────────────────────────────────────

function desenharTrajetoria(
  ctx: CanvasRenderingContext2D,
  from: LugarNoPalco,
  to: LugarNoPalco,
  cpCanvas: { x: number; y: number } | null,
  cor: string,
  destaque: boolean,
  isEditing: boolean,
) {
  const p1 = lugarParaXY(from)
  const p2 = lugarParaXY(to)
  const cp = cpCanvas ?? { x: (p1.cx + p2.cx) / 2, y: (p1.cy + p2.cy) / 2 }
  const isStraight = !cpCanvas

  // Direção no endpoint para a setinha
  const dx = isStraight ? p2.cx - p1.cx : 2 * (p2.cx - cp.x)
  const dy = isStraight ? p2.cy - p1.cy : 2 * (p2.cy - cp.y)
  const len = Math.sqrt(dx * dx + dy * dy)
  if (len < 1) return
  const ux = dx / len, uy = dy / len

  const alpha = isEditing ? 'cc' : destaque ? '99' : '33'

  // Curva
  ctx.strokeStyle = cor + alpha
  ctx.lineWidth = isEditing ? 2 : 1.5
  ctx.setLineDash(isStraight ? [4, 5] : [])
  ctx.beginPath()
  ctx.moveTo(p1.cx, p1.cy)
  if (cpCanvas) ctx.quadraticCurveTo(cp.x, cp.y, p2.cx, p2.cy)
  else ctx.lineTo(p2.cx, p2.cy)
  ctx.stroke()
  ctx.setLineDash([])

  // Setinha no destino
  const ax = p2.cx - ux * (RAIO + 2)
  const ay = p2.cy - uy * (RAIO + 2)
  const sz = 7
  ctx.beginPath()
  ctx.moveTo(ax, ay)
  ctx.lineTo(ax - ux * sz + uy * sz * 0.5, ay - uy * sz - ux * sz * 0.5)
  ctx.lineTo(ax - ux * sz - uy * sz * 0.5, ay - uy * sz + ux * sz * 0.5)
  ctx.closePath()
  ctx.fillStyle = cor + alpha
  ctx.fill()

  // Ponto de controle (apenas no modo edição)
  if (isEditing) {
    // Linhas-guia
    ctx.strokeStyle = '#ffffff18'
    ctx.lineWidth = 1
    ctx.setLineDash([2, 3])
    ctx.beginPath()
    ctx.moveTo(p1.cx, p1.cy); ctx.lineTo(cp.x, cp.y); ctx.lineTo(p2.cx, p2.cy)
    ctx.stroke()
    ctx.setLineDash([])

    // Bolinha
    ctx.beginPath()
    ctx.arc(cp.x, cp.y, RAIO_CP, 0, Math.PI * 2)
    ctx.fillStyle = cor
    ctx.fill()
    ctx.strokeStyle = '#ffffffaa'
    ctx.lineWidth = 1.5
    ctx.stroke()
  }
}

// ─── Componente ─────────────────────────────────────────────────────────────

interface Props {
  coreografia: Coreografia
  formacao: Formacao
  prevLugares?: Lugar[]
  ghostLugares?: Lugar[]
  selectedIdxs: Set<number>
  trajetoiraEditando?: number | null
  playbackLugares?: Lugar[]
  isPlaying?: boolean
  readonly?: boolean
  onMoverBailarino?: (idx: number, lugar: LugarNoPalco) => void
  onToggleSelect?: (idx: number, addToSelection: boolean) => void
  onClearSelection?: () => void
  onSetTrajetoria?: (bailarinoIdx: number, pontos: PontoControle[]) => void
}

export function Tablado({
  coreografia,
  formacao,
  prevLugares,
  ghostLugares,
  selectedIdxs,
  trajetoiraEditando,
  playbackLugares,
  isPlaying,
  readonly = false,
  onMoverBailarino,
  onToggleSelect,
  onClearSelection,
  onSetTrajetoria,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Refs para evitar recriar callbacks
  const lugaresRef = useRef<Lugar[]>(formacao.lugares)
  const selectedRef = useRef<Set<number>>(selectedIdxs)
  const prevLugaresRef = useRef<Lugar[] | undefined>(prevLugares)
  const trajetoiraRef = useRef<number | null | undefined>(trajetoiraEditando)
  const caminhoRef = useRef<(PontoControle[] | null | undefined)[]>(formacao.caminhos ?? [])
  const playbackLugaresRef = useRef<Lugar[] | undefined>(playbackLugares)
  const isPlayingRef = useRef(isPlaying ?? false)

  useEffect(() => { lugaresRef.current = formacao.lugares }, [formacao.lugares])
  useEffect(() => { selectedRef.current = selectedIdxs }, [selectedIdxs])
  useEffect(() => { prevLugaresRef.current = prevLugares }, [prevLugares])
  useEffect(() => { trajetoiraRef.current = trajetoiraEditando }, [trajetoiraEditando])
  useEffect(() => { caminhoRef.current = formacao.caminhos ?? [] }, [formacao.caminhos])
  useEffect(() => { playbackLugaresRef.current = playbackLugares }, [playbackLugares])
  useEffect(() => { isPlayingRef.current = isPlaying ?? false }, [isPlaying])

  const readonlyRef = useRef(readonly)
  useEffect(() => { readonlyRef.current = readonly }, [readonly])

  // Drag — bailarino
  const draggingRef = useRef<{ idx: number; offsetX: number; offsetY: number } | null>(null)
  const dragStartRef = useRef<{ x: number; y: number } | null>(null)
  const hasDraggedRef = useRef(false)

  // Drag — ponto de controle
  const draggingCPRef = useRef<{ bailarinoIdx: number; x: number; y: number } | null>(null)

  // ─── Função de desenho ──────────────────────────────────────────────────

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, TOTAL_W, ALTURA)

    // Coxias
    ctx.fillStyle = COR_COXIA
    ctx.fillRect(0, 0, COXIA_W, ALTURA)
    ctx.fillRect(COXIA_W + PISO_W, 0, COXIA_W, ALTURA)

    // Piso
    ctx.fillStyle = COR_PISO
    ctx.fillRect(COXIA_W, 0, PISO_W, ALTURA)

    // Grid
    ctx.strokeStyle = COR_GRID
    ctx.lineWidth = 1
    for (let x = 0; x <= 14; x++) {
      ctx.beginPath(); ctx.moveTo(COXIA_W + x * CASA, 0); ctx.lineTo(COXIA_W + x * CASA, ALTURA); ctx.stroke()
    }
    for (let y = 0; y <= Math.ceil(ALTURA / CASA); y++) {
      ctx.beginPath(); ctx.moveTo(COXIA_W, y * CASA); ctx.lineTo(COXIA_W + PISO_W, y * CASA); ctx.stroke()
    }

    // Cruz central
    const cxC = COXIA_W + PISO_W / 2, cyC = ALTURA / 2
    ctx.strokeStyle = COR_AMBAR + '44'
    ctx.lineWidth = 1
    ctx.setLineDash([4, 5])
    ctx.beginPath(); ctx.moveTo(cxC, 0); ctx.lineTo(cxC, ALTURA); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(COXIA_W, cyC); ctx.lineTo(COXIA_W + PISO_W, cyC); ctx.stroke()
    ctx.setLineDash([])

    // Borda piso
    ctx.strokeStyle = COR_BORDA
    ctx.lineWidth = 2
    ctx.strokeRect(COXIA_W, 0, PISO_W, ALTURA)

    // Rótulos coxias
    ctx.fillStyle = '#6f6a61'
    ctx.font = '11px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('ESQ', COXIA_W / 2, ALTURA / 2)
    ctx.fillText('DIR', COXIA_W + PISO_W + COXIA_W / 2, ALTURA / 2)

    // ── Trajetórias (desabilitado durante playback) ───────────────────────
    const prevL = !isPlayingRef.current ? prevLugaresRef.current : undefined
    if (prevL) {
      const editIdx = trajetoiraRef.current
      coreografia.elenco.forEach((bailarino, idx) => {
        const prev = prevL[idx]
        const cur = lugaresRef.current[idx]
        if (!prev || prev.tipo !== 'palco' || !cur || cur.tipo !== 'palco') return

        const isEditing = editIdx === idx
        const destaque = selectedRef.current.has(idx)

        // Ponto de controle: ref durante drag, store caso contrário
        let cpCanvas: { x: number; y: number } | null = null
        if (draggingCPRef.current?.bailarinoIdx === idx) {
          const { x, y } = draggingCPRef.current
          cpCanvas = { x: COXIA_W + x * PISO_W, y: y * ALTURA }
        } else {
          const stored = caminhoRef.current[idx]?.[0] ?? null
          if (stored) cpCanvas = normParaCanvas(stored)
        }

        desenharTrajetoria(ctx, prev, cur, cpCanvas, bailarino.cor, destaque, isEditing)
      })
    }

    // ── Ghost: próxima formação ───────────────────────────────────────────
    if (ghostLugares) {
      coreografia.elenco.forEach((bailarino, idx) => {
        const g = ghostLugares[idx]
        if (!g || g.tipo !== 'palco') return
        const { cx, cy } = lugarParaXY(g)
        ctx.beginPath()
        ctx.arc(cx, cy, RAIO, 0, Math.PI * 2)
        ctx.strokeStyle = bailarino.cor + '55'
        ctx.lineWidth = 1.5
        ctx.setLineDash([3, 3])
        ctx.stroke()
        ctx.setLineDash([])
      })
    }

    // ── Bailarinos ────────────────────────────────────────────────────────
    const lugares = playbackLugaresRef.current ?? lugaresRef.current
    const selected = isPlayingRef.current ? new Set<number>() : selectedRef.current

    coreografia.elenco.forEach((bailarino, idx) => {
      const lugar = lugares[idx]
      if (!lugar || lugar.tipo !== 'palco') return
      const { cx, cy } = lugarParaXY(lugar)
      const isDragging = draggingRef.current?.idx === idx
      const isSelected = selected.has(idx)

      if (isSelected) {
        ctx.beginPath()
        ctx.arc(cx, cy, RAIO + 5, 0, Math.PI * 2)
        ctx.strokeStyle = COR_AMBAR
        ctx.lineWidth = 2
        ctx.stroke()
      }

      ctx.beginPath()
      ctx.arc(cx, cy, RAIO, 0, Math.PI * 2)
      ctx.fillStyle = isDragging ? bailarino.cor + 'bb' : bailarino.cor
      ctx.fill()

      ctx.fillStyle = '#fff'
      ctx.font = `bold ${bailarino.curto.length > 2 ? '9' : '10'}px sans-serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(bailarino.curto, cx, cy)

      ctx.fillStyle = '#a9a398'
      ctx.font = '9px sans-serif'
      ctx.textBaseline = 'top'
      ctx.fillText(bailarino.nome.split(' ')[0] ?? bailarino.nome, cx, cy + RAIO + 3)
    })

    ctx.textBaseline = 'alphabetic'
  }, [coreografia.elenco, ghostLugares])

  useEffect(() => { draw() }, [draw, formacao.lugares, formacao.caminhos, selectedIdxs, trajetoiraEditando, prevLugares, playbackLugares, isPlaying])

  // ─── Interação ──────────────────────────────────────────────────────────

  const onMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isPlayingRef.current || readonlyRef.current) return
    const canvas = canvasRef.current
    if (!canvas) return
    const { rect, scaleX, scaleY } = lerCanvas(canvas)
    const cx = (e.clientX - rect.left) * scaleX
    const cy = (e.clientY - rect.top) * scaleY

    // Verificar se clicou no ponto de controle da trajetória
    const editIdx = trajetoiraRef.current
    if (editIdx !== null && editIdx !== undefined) {
      const prevL = prevLugaresRef.current
      const prev = prevL?.[editIdx]
      const cur = lugaresRef.current[editIdx]
      if (prev && prev.tipo === 'palco' && cur && cur.tipo === 'palco') {
        // Posição atual do CP
        const stored = caminhoRef.current[editIdx]?.[0] ?? null
        const cpPos = stored
          ? normParaCanvas(stored)
          : { x: (lugarParaXY(prev).cx + lugarParaXY(cur).cx) / 2, y: (lugarParaXY(prev).cy + lugarParaXY(cur).cy) / 2 }

        if (hitTestXY(cpPos.x, cpPos.y, cx, cy, RAIO_CP + 4)) {
          const norm = canvasParaNorm(cpPos.x, cpPos.y)
          draggingCPRef.current = { bailarinoIdx: editIdx, x: norm.x, y: norm.y }
          return
        }
      }
    }

    // Verificar bailarino
    dragStartRef.current = { x: cx, y: cy }
    hasDraggedRef.current = false
    const lugares = lugaresRef.current
    for (let i = coreografia.elenco.length - 1; i >= 0; i--) {
      const lugar = lugares[i]
      if (!lugar || lugar.tipo !== 'palco') continue
      if (hitTest(lugar, cx, cy)) {
        const pos = lugarParaXY(lugar)
        draggingRef.current = { idx: i, offsetX: cx - pos.cx, offsetY: cy - pos.cy }
        return
      }
    }
  }, [coreografia.elenco])

  const onMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const { rect, scaleX, scaleY } = lerCanvas(canvas)
    const cx = (e.clientX - rect.left) * scaleX
    const cy = (e.clientY - rect.top) * scaleY

    // Drag ponto de controle
    if (draggingCPRef.current) {
      const norm = canvasParaNorm(cx, cy)
      draggingCPRef.current = { ...draggingCPRef.current, x: norm.x, y: norm.y }
      draw()
      return
    }

    // Drag bailarino
    if (!draggingRef.current || !dragStartRef.current) return
    if (!hasDraggedRef.current) {
      const dx = cx - dragStartRef.current.x, dy = cy - dragStartRef.current.y
      if (dx * dx + dy * dy < DRAG_THRESHOLD ** 2) return
      hasDraggedRef.current = true
    }
    const movCx = cx - draggingRef.current.offsetX
    const movCy = cy - draggingRef.current.offsetY
    const idx = draggingRef.current.idx
    lugaresRef.current = lugaresRef.current.map((l, i) =>
      i === idx ? xyParaLugar(movCx, movCy) : l
    )
    draw()
  }, [draw])

  const onMouseUp = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    // Soltar ponto de controle
    if (draggingCPRef.current) {
      const { bailarinoIdx, x, y } = draggingCPRef.current
      onSetTrajetoria?.(bailarinoIdx, [{ x, y }])
      draggingCPRef.current = null
      draw()
      return
    }

    // Soltar bailarino
    if (!draggingRef.current) {
      onClearSelection?.()
    } else if (!hasDraggedRef.current) {
      onToggleSelect?.(draggingRef.current.idx, e.shiftKey || e.metaKey || e.ctrlKey)
    } else {
      const novoLugar = lugaresRef.current[draggingRef.current.idx]
      if (novoLugar?.tipo === 'palco') onMoverBailarino?.(draggingRef.current.idx, novoLugar)
    }

    draggingRef.current = null
    dragStartRef.current = null
    hasDraggedRef.current = false
    draw()
  }, [draw, onMoverBailarino, onToggleSelect, onClearSelection, onSetTrajetoria])

  const onMouseLeave = useCallback(() => {
    if (draggingCPRef.current) {
      const { bailarinoIdx, x, y } = draggingCPRef.current
      onSetTrajetoria?.(bailarinoIdx, [{ x, y }])
      draggingCPRef.current = null
    } else if (draggingRef.current && hasDraggedRef.current) {
      const novoLugar = lugaresRef.current[draggingRef.current.idx]
      if (novoLugar?.tipo === 'palco') onMoverBailarino?.(draggingRef.current.idx, novoLugar)
    }
    draggingRef.current = null
    dragStartRef.current = null
    hasDraggedRef.current = false
  }, [onMoverBailarino, onSetTrajetoria])

  return (
    <canvas
      ref={canvasRef}
      width={TOTAL_W}
      height={ALTURA}
      className="w-full max-w-[720px] rounded select-none"
      style={{ aspectRatio: `${TOTAL_W}/${ALTURA}`, cursor: isPlaying ? 'default' : 'default' }}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseLeave}
    />
  )
}
