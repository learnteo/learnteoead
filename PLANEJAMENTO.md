# LearnTeo — Planejamento e Handoff

> Documento autossuficiente para dar continuidade ao projeto (inclusive por outra IA).
> Descreve o estado atual, a arquitetura, como rodar e o roadmap de features.

---

## 1. Visão geral

**LearnTeo** é uma plataforma web de **cursos de Teologia gratuitos**, de orientação
**protestante com foco pentecostal** (com um curso de EBD com toques da Congregação Cristã
no Brasil). O aluno se cadastra, estuda aulas com **vídeos do YouTube embutidos**, lê o
**conteúdo em texto**, acessa **materiais (artigos e livros)**, **comenta** e acompanha seu
**progresso**.

- Diretório do projeto: `learnteo/`
- Estado: **funcional** (Frentes 1 e 2 concluídas; 3–4 cursos, ~42 matérias, ~312 aulas).
- Orientação teológica: **protestante/pentecostal, nunca conteúdo católico**. Professores
  em vídeo vêm de uma *whitelist* de nomes evangélicos/pentecostais confiáveis
  (`lib/teachers.ts`) + o canal **BibleProject**.

---

## 2. Stack e como rodar

**Stack:** Next.js 15 (App Router + Server Actions), React 19, TypeScript, Knex + PostgreSQL,
`jose` (sessão JWT em cookie), `bcryptjs`, Tailwind CSS 4, `react-markdown` + `remark-gfm`.
Gerenciador de pacotes: **pnpm**. Estilo: CSS com design tokens em `app/globals.css` + estilos
inline (sem biblioteca de UI).

**Banco (desenvolvimento):** container Docker `learnteo-db` na porta **5433**.
```bash
docker start learnteo-db   # ou docker run -d --name learnteo-db \
  # -e POSTGRES_USER=learnteo -e POSTGRES_PASSWORD=learnteo -e POSTGRES_DB=learnteo -p 5433:5432 postgres
```

**Rodar:**
```bash
pnpm install
cp .env.example .env         # ajuste DATABASE_URL e SESSION_SECRET
pnpm db:setup                # migrations + seeds (idempotentes)
pnpm dev                     # http://localhost:3000
```

**Admin padrão (dev):** `admin@learnteo.dev` / `admin123` (seed `00_admin.js`). Troque em produção.

**Deploy (produção):** basta trocar a `DATABASE_URL` para o **Neon** (Postgres serverless);
o SSL liga automaticamente para hosts remotos (`lib/db.ts`, `knexfile.js`). Definir
`SESSION_SECRET` forte (obrigatório em produção). Publicar ex. na Vercel.

**Scripts npm:** `dev`, `build`, `start`, `migrate`, `migrate:rollback`, `seed`, `db:setup`, `db:reset`.

---

## 3. Modelo de dados (PostgreSQL via Knex)

Hierarquia de conteúdo: `courses → subjects → modules → lessons → (videos, resources)`.
Dados do usuário: `users`, `comments`, `progress`.

- **courses**: id, slug, title, description, `kind` (`faculdade`|`tematico`|`ebd`), emoji, sort_order, **active**.
- **subjects** (matérias/disciplinas): id, slug, title, description, semester (1..8), area, hours, sort_order, **course_id** (FK).
- **modules**: id, subject_id (FK), slug, title, description, sort_order, **active**.
- **lessons** (aulas): id, module_id (FK), slug (único, estável entre reseeds), title, summary, content (markdown), duration_min, sort_order, **active**.
- **videos**: id, lesson_id (FK), title, teacher, url, youtube_id, kind (`video`|`search`|`channel`|`playlist`), sort_order, **active**.
- **resources** (materiais): id, lesson_id (FK), title, url, type (`artigo`|`pdf`|`link`|`livro`), sort_order.
- **users**: id, name, email (único), password_hash (bcrypt), role (`student`|`admin`), avatar_url, created_at.
- **comments**: id, lesson_id (FK), user_id (FK), **parent_id** (respostas aninhadas), body, created_at.
- **progress**: (user_id, lesson_slug) PK, done, updated_at. **Chaveado por slug** (não id) para
  sobreviver a reseeds de conteúdo.
- **notes**: (user_id, lesson_slug) PK, body, updated_at — anotações pessoais.
- **bookmarks**: (user_id, lesson_slug) PK, created_at — favoritos.
- **quiz_questions**: id, module_id, question, options jsonb, correct_index, explanation, sort_order.
- **quiz_attempts**: id, user_id, module_id, score, answers jsonb, created_at.

Migrations em `migrations/`. Seeds em `seeds/` (`00_admin`, `01_curriculo` = bacharelado,
`02_panorama-livros`, `03_ebd`, `04_credo-ccb`).

> **IMPORTANTE — seeds não-destrutivos:** os seeds fazem *merge* seletivo e **nunca
> sobrescrevem** `content` das aulas nem vídeos já curados; só criam o que falta. `pnpm seed`
> é seguro de re-rodar. Preserva usuários, progresso e comentários.

---

## 4. Features já implementadas

**Aluno**
- Cadastro/login/logout (sessão JWT httpOnly; bcrypt).
- Home lista **cursos**; página de curso (`/curso/[slug]`) com catálogo filtrável.
- **Filtros** no catálogo: busca textual, semestre, área, professor, status de progresso; botão limpar.
- Matéria (`/materia/[slug]`) → módulos → aulas (checklist) + **quiz** do módulo.
- Aula (`/aula/[slug]`) com breadcrumb, navegação, vídeos (IFrame API), markdown com **refs bíblicas**,
  materiais, **anotações** (autosave), **favoritos**, comentários.
- **Progresso** por aula (checkbox + auto-concluir ao fim do vídeo), barras por matéria/curso/geral.
- **"Continuar de onde parei"** (painel e curso), via `progress.updated_at`.
- **Certificado** em `/certificado/[courseSlug]` quando o curso está 100%.
- **Busca global** `/buscar?q=` (cursos, matérias, aulas, professores).
- **Gamificação**: streak de dias + marcos no painel.
- **Comentários** com **respostas aninhadas**, **avatares** e **moderação automática**
  (`lib/moderation.ts` bloqueia links, palavrões e spam; admin isento).
- **Página do professor** (`/professor/[slug]`): aulas com vídeo daquele professor + link do canal.
- Tema claro/escuro; páginas `not-found`/`loading`/`error`.

**Admin (`/admin`, role=admin)**
- CRUD de cursos, matérias, módulos, aulas (conteúdo/duração), vídeos (extrai youtube_id do link) e materiais.
- **Quiz**: cadastrar/excluir perguntas por módulo.
- **Ativar/Desativar** curso, módulo, aula e vídeo (flag `active`): ocultar do público sem apagar
  (selo "oculto" + botão). Público só vê itens ativos.

**Conteúdo/curadoria (utilitários em `scripts/`)**
- Conteúdo das aulas é **texto original** (gerado com apoio de IA, não copiado).
- Vídeos são **curados por script**: para cada aula, busca no YouTube por professor+tema,
  **verifica embutibilidade via oEmbed** e embute vídeos de **vários professores diferentes**
  (até 6/aula). Scripts: `curar-videos-todos.js` (aceita `--course=<slug>`),
  `aplicar-conteudo.js`, `adicionar-aulas.js`.

---

## 5. Convenções importantes (ler antes de mexer)

- **Filtro `active`:** as queries em `lib/queries.ts` têm parâmetro `includeInactive`
  (default `false` = visão pública). O admin passa `true`. Ao criar novas queries/páginas,
  respeitar isso para não vazar conteúdo desativado ao público.
- **Progresso por slug:** ao mexer em conteúdo, manter slugs estáveis (o progresso depende deles).
- **Não re-semear cegamente em produção:** seeds são idempotentes/não-destrutivos, mas o
  `db:reset` apaga tudo. Use `migrate` + `seed`.
- **Orientação teológica:** manter protestante/pentecostal; não introduzir conteúdo católico.
  Vídeos só de nomes da whitelist (`lib/teachers.ts`) + BibleProject.
- **Server Actions** para mutações (auth, progresso, comentários, admin). Autorização checada no
  servidor (`requireAdmin`, ownership em comentários).

---

## 6. Roadmap

### ✅ Frente 1 — Ganhos rápidos (CONCLUÍDA)
Respostas aninhadas nos comentários; "continuar de onde parei"; avatares; markdown real no
conteúdo; SESSION_SECRET obrigatório em produção; páginas not-found/loading/error.

### ✅ Extra — Desativar/ativar (CONCLUÍDA)
Flag `active` em curso/módulo/aula/vídeo, com filtro no público e toggles no admin.

### ✅ Frente 2 — Aprendizado & engajamento (CONCLUÍDA)
1. **Certificado de conclusão por curso** — botão ao 100%; `/certificado/[courseSlug]` imprimível.
2. **Anotações pessoais + favoritos** — tabelas `notes` / `bookmarks` (por slug); UI na aula + painel.
3. **Busca global** — `/buscar?q=` + campo no header.
4. **Player** — YouTube IFrame API: auto-concluir no `ended` + posição em localStorage.
5. **Gamificação (básica)** — streak + marcos derivados de `progress.updated_at` (sem tabela extra).
6. **Quiz / avaliações** — `quiz_questions` / `quiz_attempts`; UI no módulo; CRUD no admin.
7. **Bíblia integrada** — refs (ex. "Jo 3.16") linkadas à Bíblia Online (NVI) no Markdown.

### 🗂️ Backlog (frentes não priorizadas)
- **Conta & comunidade:** perfil editável (nome/senha/avatar), reset de senha + verificação de
  e-mail, login Google, curtidas/edição/notificações de comentário.
- **Admin, SEO & robustez:** reordenar (drag-and-drop) e editar vídeos/recursos; "curar vídeos"
  pela UI; gestão de usuários; fila de moderação; dashboard/analytics; professores como entidade no
  banco; `generateMetadata`/OpenGraph + `sitemap.ts`/`robots.ts`; PWA/offline; rate limiting;
  testes + CI; deploy Neon/Vercel.

---

## 7. Pontos de atenção (produção)
- Definir **SESSION_SECRET** forte (já é obrigatório em produção — o app lança erro sem ela).
- Trocar as **credenciais do admin** padrão.
- Sem **rate limiting** ainda em login/cadastro/comentários (recomendado antes de abrir ao público).
- Sem **testes automatizados/CI** ainda.
- Relevância de vídeo: a curadoria automática prioriza *achar o professor*, então um ou outro
  vídeo pode ficar "próximo" do tema — ajustável pelo `/admin` (editar vídeos da aula).

---

## 8. Mapa de arquivos (referência rápida)
```
app/                       páginas (App Router)
  page.tsx                 landing (lista cursos)
  cadastro/ entrar/        auth
  painel/                  painel (progresso, streak, favoritos, anotações, certificado)
  curso/[slug]/            página do curso (catálogo filtrável)
  materia/[slug]/          matéria (módulos, aulas, quiz)
  aula/[slug]/             aula (vídeos, markdown, notas, favoritos, comentários)
  certificado/[courseSlug] certificado imprimível (100% do curso)
  buscar/                  busca global
  professor/[slug]/        aulas por professor
  admin/…                  painel administrativo (CRUD + quiz + ativar/desativar)
  not-found/loading/error  estados de UX
components/                Header, AuthForm, Catalog, Comments, VideoList, LessonCheckbox,
                           Markdown, ThemeToggle, LessonNotes, BookmarkButton, ModuleQuiz, PrintButton
lib/                       db, session, auth, queries, actions, admin-actions, moderation,
                           teachers, bible-refs
migrations/                schema (Knex) — incl. notes/bookmarks e quizzes
seeds/                     00_admin, 01_curriculo, 02_panorama-livros, 03_ebd, 04_credo-ccb
scripts/                   curadoria de vídeos e aplicação de conteúdo (utilitários de dados)
```
