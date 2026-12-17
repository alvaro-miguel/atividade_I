# GitHub Wrapped 2026 (Nuxt 4 + Supabase)

Aplicação web desenvolvida para a disciplina **Programação para Internet II** (IFPI — ADS IV, Prof. Rogério Silva), que transforma a atividade pública de qualquer usuário do GitHub em uma retrospectiva interativa no estilo *stories* do Spotify Wrapped, persistida no Supabase e com link público compartilhável.

> **Adaptação de stack:** Este projeto adapta integralmente os 10 recursos macro e todas as funcionalidades do enunciado original (Next.js 16) para **Nuxt 4 (Vue 3 + Nitro)** + **TypeScript** + **Tailwind CSS v4** + **Supabase**.

---

## Funcionalidades

1. **Home (`/`)**: formulário para gerar o Wrapped de qualquer usuário do GitHub + dois blocos independentes com os Wrappeds mais vistos e mais reagidos.
2. **Capa (`/[usuario]`)**: avatar, nome, ano, bio, botão **Começar retrospectiva**, **Compartilhar** (modal) e **Atualizar dados**.
3. **Telas da retrospectiva (`/[usuario]/[tela]`)**:
   - `numeros`: repositórios públicos, total de estrelas e seguidores.
   - `linguagens`: top 5 linguagens principais dos repositórios.
   - `destaque`: repositório com mais estrelas, descrição e link para o GitHub.
   - `ritmo`: dia da semana e faixa de horário mais ativos (com aviso de que a API pública de eventos cobre os últimos 30 dias / até 300 eventos).
   - `resumo`: card final com destaques, reações e compartilhamento.
4. **Player de stories**: barra de progresso persistente, avanço automático a cada 7 segundos, clique nas laterais e atalhos de teclado (`←`, `→` e `Espaço`).
5. **Reações**: visitantes reagem com **Fogo (🔥)**, **Palmas (👏)** e **Uau (😮)**, salvas no Supabase.
6. **Atualizar**: rebusca os dados diretamente no GitHub, recalcula as métricas, atualiza o banco e invalida o cache.
7. **Ranking (`/ranking`)**: lista dos Wrappeds mais vistos e mais reagidos.

---

## Tabela: Requisito → Arquivo(s) (10 Recursos)

| # | Recurso | Equivalente no Nuxt 4 | Arquivo(s) |
| --- | --- | --- | --- |
| 1 | **Sistema de Roteamento** | File-based routing em `app/pages/` + modal interceptado em `/[usuario]/compartilhar` | `app/pages/index.vue`, `app/pages/ranking.vue`, `app/pages/[usuario]/index.vue`, `app/pages/[usuario]/[tela].vue`, `app/pages/[usuario]/compartilhar.vue`, `app/components/ShareModal.vue` |
| 2 | **Sistema de Layouts** | Layout raiz + layout persistente do player (barra de progresso não remonta) + `useSeoMeta` + `@nuxt/fonts` | `app/app.vue`, `app/layouts/default.vue`, `app/layouts/player.vue`, `nuxt.config.ts` |
| 3 | **Sistema de Navegação** | `<NuxtLink>` entre telas e `useRouter()` / `navigateTo()` para avanço automático, setas do teclado e redirecionamento | `app/components/StoryPlayer.vue`, `app/components/GenerateForm.vue`, `app/pages/[usuario]/[tela].vue` |
| 4 | **Loading e Streaming** | `<NuxtLoadingIndicator />`, `useLazyFetch` com skeleton dedicado nas telas e dois blocos independentes na Home e Ranking | `app/components/StorySkeleton.vue`, `app/components/HomeTopViewed.vue`, `app/components/HomeTopReacted.vue`, `app/pages/[usuario]/[tela].vue` |
| 5 | **Tratamento de Erros** | Página global `app/error.vue` (404 customizado e rate limit 403/429) + `<NuxtErrorBoundary>` com "Tentar de novo" | `app/error.vue`, `app/app.vue`, `server/utils/github.ts` |
| 6 | **Server Components** | Nuxt Server Components (`*.server.vue` / `componentIslands: true`) para leitura no servidor; client-side restrito ao player, reações, modal e formulário | `nuxt.config.ts`, `app/components/WrappedSummaryBadge.server.vue`, `app/components/RankingHeader.server.vue` |
| 7 | **Busca de Dados** | Módulos server-only em `server/utils/` acessando GitHub e Supabase apenas no servidor via `runtimeConfig` | `server/utils/github.ts`, `server/utils/metrics.ts`, `server/utils/supabase.ts` |
| 8 | **Sistema de Cache** | Nitro `defineCachedFunction` e `defineCachedEventHandler` + invalidação seletiva via `useStorage('cache')` | `server/utils/cache.ts`, `server/utils/github.ts`, `server/api/ranking.get.ts` |
| 9 | **Mutações no Servidor (Server Actions)** | Endpoints `POST` no Nitro com validação **Zod**, estado pendente no cliente e invalidação de cache | `server/api/wrapped/generate.post.ts`, `server/api/wrapped/[usuario]/react.post.ts`, `app/components/GenerateForm.vue`, `app/components/ReactionBar.vue` |
| 10 | **API Routes** | Nitro REST routes `GET /api/wrapped/[usuario]` e `POST /api/wrapped/[usuario]/view` | `server/api/wrapped/[usuario]/index.get.ts`, `server/api/wrapped/[usuario]/view.post.ts` |

---

## Variáveis de Ambiente

Todas as credenciais ficam **exclusivamente no servidor** (em `runtimeConfig` no `nuxt.config.ts`, nunca em `runtimeConfig.public`):

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `SUPABASE_URL` | Sim | URL raiz do projeto Supabase (ex: `https://seu-projeto.supabase.co`, sem `/rest/v1`) |
| `SUPABASE_SECRET_KEY` | Sim | Chave secreta do servidor (`sb_secret_...` ou `service_role`) |
| `GITHUB_TOKEN` | Recomendada | Personal Access Token do GitHub (sobe o limite de 60 para 5.000 req/h) |

---

## Como Rodar Localmente

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Configure o banco no Supabase:**
   - Crie um projeto gratuito no [Supabase](https://supabase.com).
   - Abra o **SQL Editor** e execute todo o script em [`supabase/schema.sql`](supabase/schema.sql).

3. **Configure as variáveis de ambiente:**
   ```bash
   cp .env.example .env
   ```
   Preencha `SUPABASE_URL`, `SUPABASE_SECRET_KEY` e `GITHUB_TOKEN` no `.env`.

4. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```
   Acesse `http://localhost:3000`.

---

## Deploy na Vercel (Plano Hobby / Gratuito)

1. Suba o repositório para o GitHub (o `.env` já está ignorado no `.gitignore`).
2. Na [Vercel](https://vercel.com), importe o repositório — o framework **Nuxt** é detectado automaticamente.
3. Em **Settings → Environment Variables**, adicione:
   - `SUPABASE_URL`
   - `SUPABASE_SECRET_KEY`
   - `GITHUB_TOKEN`
4. Clique em **Deploy**.
