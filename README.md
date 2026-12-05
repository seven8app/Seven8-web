# Seven8 Web

Frontend web da plataforma **Seven8** — app de coreografia para professoras de dança.

---

## Equipe

| Papel | Nome |
|---|---|
| Desenvolvimento | João Paulo Pugialli da Silva Souza |

---

## Sobre o projeto

Interface web da plataforma Seven8. Permite que professoras criem conta, montem coreografias com formações e trajetórias no editor visual de palco, sincronizem a reprodução com música e compartilhem um link público para que alunas vejam sua posição em cada formação.

---

## Stack

| Camada | Tecnologia |
|---|---|
| Framework | Next.js 16 (App Router) |
| Estilização | Tailwind CSS 4 |
| Linguagem | TypeScript 5 |
| Canvas | HTML5 Canvas 2D (sem biblioteca) |
| Package manager | pnpm |

---

## Requisitos

- Node.js 22+
- pnpm

---

## Variáveis de ambiente

Crie um arquivo `.env.local` na raiz (veja `.env.example` para o template):

```env
# URL base da API (Seven8 API)
API_URL=https://seven8-api.vercel.app
```

---

## Instalação e uso

```bash
# Instalar dependências
pnpm install

# Rodar em desenvolvimento (porta 5678)
pnpm dev

# Build de produção
pnpm build
pnpm start
```

---

## Rotas

| Rota | Autenticação | Descrição |
|---|---|---|
| `/entrar` | — | Login |
| `/cadastro` | — | Cadastro |
| `/biblioteca` | Sim | Lista de coreografias da professora |
| `/palco/:id` | Sim | Editor visual de coreografia |
| `/c/:linkId` | Não | Vista pública da coreografia para alunas |

---

## Versionamento

Este projeto segue o padrão **Semantic Versioning (semver)**: `MAJOR.MINOR.PATCH`

- **MAJOR** — mudanças que quebram compatibilidade
- **MINOR** — novas funcionalidades sem quebrar o que existe
- **PATCH** — correções de bugs e ajustes menores

> Para o histórico completo de alterações, consulte o [CHANGELOG.md](./CHANGELOG.md).
