# LearnTeo

Formação em **Teologia** (perspectiva **protestante, com foco pentecostal**),
gratuita, com aulas em vídeo, artigos, comentários e acompanhamento de
progresso individual. Feito com Next.js 15, Knex e PostgreSQL.

## Funcionalidades

- **Cadastro/login** de usuários (sessão por cookie JWT, senha com bcrypt).
- **Currículo** de 8 semestres → matérias → módulos → aulas → vídeos.
- **Vídeos do YouTube** por aula: vídeos embutidos + sugestões por professor/tema.
  Roster de professores evangélicos/pentecostais confiáveis (ver `lib/teachers.ts`).
- **Progresso individual** por aula, com barras de progresso por matéria e geral.
- **Comentários** por aula (com exclusão pelo autor ou admin).
- **Artigos/materiais** complementares por aula.
- **Painel admin** (`/admin`) para gerenciar matérias, módulos, aulas, vídeos e materiais.
- Tema claro/escuro, responsivo, tudo em português.

## Stack

- Next.js 15 (App Router, Server Actions) + React 19 + TypeScript
- Tailwind CSS 4 + design tokens em `app/globals.css`
- Knex + `pg` (PostgreSQL) — migrations e seeds
- `jose` (JWT) + `bcryptjs` (hash de senha)

## Como rodar (desenvolvimento)

Pré-requisitos: Node 20+, pnpm e um PostgreSQL acessível.

1. **Banco local (Docker)** — já existe um container `learnteo-db` na porta 5433:

   ```bash
   docker start learnteo-db          # se já criado
   # ou criar do zero:
   docker run -d --name learnteo-db \
     -e POSTGRES_USER=learnteo -e POSTGRES_PASSWORD=learnteo -e POSTGRES_DB=learnteo \
     -p 5433:5432 postgres
   ```

2. **Variáveis de ambiente** — copie `.env.example` para `.env` (já configurado
   para o container acima) e defina um `SESSION_SECRET` forte.

3. **Instalar, migrar e semear**:

   ```bash
   pnpm install
   pnpm db:setup      # roda migrations + seeds (currículo + admin)
   pnpm dev           # http://localhost:3000
   ```

### Acesso admin padrão

- **E-mail:** `admin@learnteo.dev`
- **Senha:** `admin123`  ← **troque em produção.**

## Scripts

| Comando | O que faz |
|---|---|
| `pnpm dev` | Servidor de desenvolvimento |
| `pnpm build` / `pnpm start` | Build e produção |
| `pnpm migrate` | Aplica migrations |
| `pnpm seed` | Roda os seeds (idempotente: preserva usuários, progresso e comentários) |
| `pnpm db:setup` | migrate + seed |
| `pnpm db:reset` | Recria tudo do zero (apaga dados) |

## Deploy com Neon (produção)

O código é agnóstico: basta trocar a `DATABASE_URL` pela connection string do
Neon (com `?sslmode=require`). O `knexfile.js` e `lib/db.ts` ligam o SSL
automaticamente para hosts remotos.

```bash
DATABASE_URL="postgresql://user:pass@ep-xxx.sa-east-1.aws.neon.tech/neondb?sslmode=require" pnpm migrate
DATABASE_URL="..." pnpm seed
```

Depois publique (ex.: Vercel) definindo `DATABASE_URL` e `SESSION_SECRET` como
variáveis de ambiente.

## Estrutura

```
app/                 páginas (App Router)
  page.tsx           landing
  cadastro, entrar   autenticação
  painel             painel do aluno (progresso)
  materia/[slug]     matéria: módulos, aulas, checklist
  aula/[slug]        aula: vídeos, artigo, materiais, comentários
  admin/…            painel administrativo
components/          Header, AuthForm, LessonCheckbox, VideoList, Comments…
lib/                 db, session, auth, queries, actions, admin-actions, teachers
migrations/          schema (Knex)
seeds/               00_admin.js, 01_curriculo.js (a ementa)
```

## Observações sobre os vídeos

Os vídeos padrão são **links de busca no YouTube** já filtrados por professor +
tema (nunca quebram). Alguns vídeos específicos foram **curados e embutidos**.
Use o painel `/admin` para trocar qualquer sugestão por um vídeo específico —
ao colar o link do YouTube, o ID é extraído automaticamente para embutir.

Confira o selo de verificação dos canais antes de divulgar (há canais de
repostagem de terceiros), sobretudo para Hernandes Dias Lopes e Augustus
Nicodemus.
