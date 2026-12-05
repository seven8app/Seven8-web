# Changelog

## [0.4.0] - 2026-12-05

### Added
- **Fase F — Playback**: reprodução animada das formações via `requestAnimationFrame`; hook `usePlayback` com stop/play/pause/seek e timer em ms; controles no header do editor; barra de progresso deslizante por bloco na timeline; `calcularLugaresNaMs` interpola posições dos bailarinos (linear ou Bézier quadrático) a cada frame
- **Fase G — Música**: tipo `Musica` (`url`, `nome`, `duracaoMs?`) em `Coreografia`; upload via `POST /coreografias/:id/musica` (server action com `FormData`); hook `useAudio` sincroniza elemento `<audio>` com os eventos play/pause/stop/seek do playback sem polling por frame; nome do arquivo exibido em âmbar no header com botão de remoção
- **Fase G — Link público**: botão de compartilhar gera ou reutiliza link via `POST /coreografias/:id/publicar`, copia `origin/c/:linkId` para o clipboard e confirma com ícone de check; página pública `/c/:linkId` acessível sem autenticação; `VisualizadorPublico` reutiliza `Tablado` em modo `readonly` e `ReguaDaTimeline` em modo `editable={false}`

---

## [0.3.0] - 2026-12-04

### Added
- **Fase 3 — Editor de palco**: página dinâmica `/palco/:id` (`export const instant = false`); componente orquestrador `EditorPalco` (client); canvas `Tablado` em HTML5 Canvas 2D — drag-and-drop de bailarinos com `DRAG_THRESHOLD`, seleção individual e múltipla com Shift/Ctrl, labels com sigla, `PainelLateral` com lista de formações e elenco; auto-save com debounce de 700 ms via `useAutoSave`
- **Fase A — Canvas visual**: ghosts das formações anterior e posterior com opacidade reduzida; cruz central de referência; halo âmbar nos bailarinos selecionados; indicador de formação ativa (linha âmbar no topo do bloco da timeline)
- **Fase B — Gestão de formações**: renomear inline com duplo clique ou ícone de lápis; duplicar (cópia com novo `id`); reordenar via drag-and-drop HTML5 com anel de destaque; deletar com etapa de confirmação inline; `formacaoAtualIdx` atualizado corretamente após reordenação
- **Fase C — Barra de comandos**: `BarraDeComandos` aparece ao selecionar bailarinos; seletor de 18 cores; renomear nome longo e sigla; excluir selecionados (com remoção dos `lugares` em todas as formações)
- **Fase D — Trajetórias**: curvas de Bézier quadráticas entre formações; ponto de controle arrastável no canvas; `caminhos?: (PontoControle[] | null)[]` adicionado a `Formacao`; seta na ponta da curva; modo de edição ativado por bailarino na `BarraDeComandos`; `desenharTrajetoria` como função de módulo no `Tablado`
- **Fase E — Timeline/régua**: `ReguaDaTimeline` com blocos de largura fixa (128 px); edição inline de timecode via `TimecodeEdit`; rolagem suave (`scrollIntoView`) até o bloco ativo; botão `+` fixado à direita
- Navegação por teclado: `←` / `→` trocam formação, `Esc` limpa seleção

---

## [0.2.0] - 2026-12-04

### Added
- Autenticação JWT: login, cadastro, refresh token, logout; cookies `httpOnly` (`s8_access`, `s8_refresh`)
- `proxy.ts` — Next.js proxy function para refresh proativo de tokens antes do render; seta novos cookies via `NextResponse`
- `apiFetch` com retry automático em 401 (tenta refresh antes de redirecionar para `/entrar`)
- Biblioteca de coreografias: listagem, criação via wizard (nome, local, turma, quantidade, tipo de palco), exclusão com confirmação
- `export const instant = false` nos server components dinâmicos — contorna incompatibilidade de `dynamic = 'force-dynamic'` com `cacheComponents: true`

---

## [0.1.0] - 2026-12-02

### Added
- Setup do projeto: Next.js 16 (App Router), Tailwind CSS 4, TypeScript 5, pnpm
- Tokens de design customizados via `@theme`: `palco`, `piso`, `chrome`, `eleva`, `eleva2`, `ink`, `ink2`, `ink3`, `amber-400`
- Configurações: `cacheComponents: true`, `partialPrefetching: true`, Turbopack com loader do Tailwind 4
