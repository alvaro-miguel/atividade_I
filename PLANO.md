# Plano de Implementação — GitHub Wrapped com Nuxt 4 + Supabase

> Adaptação da atividade prática **GitHub Wrapped** (Programação para Internet II · IFPI · Prof. Rogério Silva) para **Nuxt.js (Nuxt 4)** + **TypeScript** + **Tailwind CSS** + **Supabase**, mantendo integralmente todas as funcionalidades, o modelo de dados, o deploy na Vercel e a equivalência técnica para os **10 recursos macro**.

---

## 1. Stack e Adaptação Arquitetural (Next.js → Nuxt)

| Camada | Tecnologia | Observação |
| --- | --- | --- |
| Framework | **Nuxt 4** (Vue 3 + Nitro) + TypeScript | Estrutura moderna `app/` (front/SSR) e `server/` (backend integrado) |
| Banco de dados | **Supabase** (Postgres) | Acessado **apenas no servidor** (`server/utils/supabase.ts`) com a chave secreta |
| Dados externos | **API REST do GitHub** | Chamadas feitas só no servidor usando `GITHUB_TOKEN` via `runtimeConfig` |
| Estilo | **Tailwind CSS v4** | Visual inspirado no Spotify Wrapped (cores vibrantes, tipografia forte, animações) |
| Fontes | **`@nuxt/fonts`** | Equivalente ao `next/font`, com otimização automática de fontes |
| Validação | **Zod** | Validação de entrada nas rotas de mutação do servidor |
| Hospedagem | **Vercel** (Hobby / gratuito) | Nitro detecta Vercel automaticamente (`vercel` preset) |

### Segurança de segredos
- `GITHUB_TOKEN`, `SUPABASE_URL` e `SUPABASE_SECRET_KEY` ficam **exclusivamente** em `.env` (local) e nas variáveis de ambiente da Vercel.
- No `nuxt.config.ts`, ficam em `runtimeConfig` (raiz, **nunca** dentro de `runtimeConfig.public`), garantindo que o navegador nunca tenha acesso às chaves.

---

## 2. Mapeamento dos 10 Recursos Macro (Next.js → Nuxt)

| # | Recurso (Enunciado) | Equivalente no Nuxt 4 | Onde será implementado |
| --- | --- | --- | --- |
| 1 | **Sistema de Roteamento** | File-based routing em `app/pages/`: estáticas (`/`, `/ranking`), dinâmicas (`/[usuario]`, `/[usuario]/[tela]`), rota aninhada para o player e rota `/[usuario]/compartilhar` (página completa + abertura como modal interceptado via navegação na mesma sessão) | `app/pages/index.vue`, `app/pages/ranking.vue`, `app/pages/[usuario]/index.vue`, `app/pages/[usuario]/compartilhar.vue`, `app/pages/[usuario]/[tela].vue` |
| 2 | **Sistema de Layouts** | Layout raiz (`app/layouts/default.vue`) + `useSeoMeta`/`useHead` + `@nuxt/fonts`; layout persistente do player (`app/layouts/player.vue` ou rota pai `[usuario].vue` com `<NuxtPage />`) para a barra de progresso não remontar entre telas | `app/app.vue`, `app/layouts/default.vue`, `app/layouts/player.vue`, `nuxt.config.ts` |
| 3 | **Sistema de Navegação** | `<NuxtLink>` entre telas + `useRouter()` / `navigateTo()` para avanço automático do timer e navegação por setas do teclado (`ArrowRight` / `ArrowLeft`) | `app/components/StoryPlayer.vue`, `app/pages/[usuario]/index.vue` |
| 4 | **Loading e Streaming** | `<NuxtLoadingIndicator />`, `useLazyFetch` / `useLazyAsyncData` com skeletons por tela na retrospectiva e **dois blocos assíncronos independentes** com estados de loading próprios na Home e/ou no Ranking | `app/components/HomeTopViewed.vue`, `app/components/HomeTopReacted.vue`, `app/components/StorySkeleton.vue`, `app/app.vue` |
| 5 | **Tratamento de Erros** | `createError({ statusCode: 404, fatal: true })` + `app/error.vue` customizado para usuário inexistente; `<NuxtErrorBoundary>` com botão **"Tentar de novo"** (`clearError`) para falha ou rate limit (403/429) da API do GitHub | `app/error.vue`, `app/pages/[usuario]/[tela].vue`, `server/utils/github.ts` |
| 6 | **Server Components** | SSR nativo + **Nuxt Server Components** (`*.server.vue` / `<NuxtIsland>` com `experimental.componentIslands: true`) para renderizar blocos de leitura no servidor; interatividade client-side restrita ao player, reações e formulário | `app/components/WrappedStats.server.vue`, `app/components/RankingList.server.vue`, `nuxt.config.ts` |
| 7 | **Busca de Dados** | Módulos server-only em `server/utils/` (`github.ts`, `metrics.ts`, `supabase.ts`) consumidos no SSR via `useFetch` / `useAsyncData`; token do GitHub e chave do Supabase nunca saem do servidor | `server/utils/github.ts`, `server/utils/metrics.ts`, `server/utils/supabase.ts` |
| 8 | **Sistema de Cache** | Nitro `defineCachedFunction` e `defineCachedEventHandler` (com `maxAge`, `swr`, `group`, `name`, `getKey`) nas chamadas ao GitHub e no Ranking + invalidação explícita via `useStorage('cache').removeItem(...)` | `server/utils/github.ts`, `server/api/ranking.get.ts`, `server/utils/cache.ts` |
| 9 | **Server Actions (Mutações)** | Nitro Server Handlers de mutação (`POST /api/wrapped/generate`, `POST /api/wrapped/[usuario]/react`) com validação Zod, estado pendente (`pending`) no formulário/botões, invalidação de cache e redirecionamento (`navigateTo`) | `server/api/wrapped/generate.post.ts`, `server/api/wrapped/[usuario]/react.post.ts`, `app/components/GenerateForm.vue`, `app/components/ReactionBar.vue` |
| 10 | **API Routes** | Nitro Server Routes REST: `GET /api/wrapped/[usuario]` (retorna JSON salvo ou 404) e `POST /api/wrapped/[usuario]/view` (registra visualização via RPC `increment_views`) | `server/api/wrapped/[usuario]/index.get.ts`, `server/api/wrapped/[usuario]/view.post.ts` |

---

## 3. Estrutura de Pastas Planejada

```text
atividade_I/
├── PLANO.md
├── README.md
├── nuxt.config.ts
├── package.json
├── .env.example
├── supabase/
│   └── schema.sql
├── shared/
│   └── types/
│       └── wrapped.ts                      # Tipos TypeScript compartilhados (app + server)
├── app/
│   ├── app.vue                             # Raiz: <NuxtLoadingIndicator />, <NuxtLayout>, <NuxtPage>
│   ├── error.vue                           # Página global de erro (404 usuário inexistente / 500)
│   ├── assets/css/main.css                 # Tailwind CSS v4 + tema visual
│   ├── layouts/
│   │   ├── default.vue                     # Layout padrão (Home, Ranking, Capa)
│   │   └── player.vue                      # Layout persistente do player (barra de progresso não remonta)
│   ├── components/
│   │   ├── GenerateForm.vue                # Formulário "Gerar Wrapped" (client)
│   │   ├── StoryPlayer.vue                 # Player de stories (timer, clique, teclado)
│   │   ├── ReactionBar.vue                 # Reações fogo/palmas/uau com estado pendente
│   │   ├── ShareModal.vue                  # Modal de compartilhar (interceptação da rota)
│   │   ├── ShareCard.vue                   # Card de resumo/compartilhamento
│   │   ├── StorySkeleton.vue               # Skeleton de loading das telas
│   │   ├── HomeTopViewed.vue               # Bloco assíncrono independente 1 (mais vistos)
│   │   ├── HomeTopReacted.vue              # Bloco assíncrono independente 2 (mais reagidos)
│   │   └── WrappedHeader.server.vue        # Server Component (Nuxt Island)
│   └── pages/
│       ├── index.vue                       # / (Home)
│       ├── ranking.vue                     # /ranking
│       └── [usuario]/
│           ├── index.vue                   # /[usuario] (Capa)
│           ├── compartilhar.vue            # /[usuario]/compartilhar (Página completa)
│           └── [tela].vue                  # /[usuario]/[tela] (5 telas da retrospectiva)
└── server/
    ├── utils/
    │   ├── supabase.ts                     # Cliente Supabase server-only
    │   ├── github.ts                       # Chamadas à API do GitHub com cache Nitro
    │   ├── metrics.ts                      # Cálculo das métricas (números, linguagens, destaque, ritmo)
    │   └── cache.ts                        # Helpers de chave e invalidação de cache
    └── api/
        ├── ranking.get.ts                  # GET /api/ranking (com cache Nitro)
        └── wrapped/
            ├── generate.post.ts            # POST /api/wrapped/generate (gera/atualiza e salva)
            └── [usuario]/
                ├── index.get.ts            # GET /api/wrapped/[usuario] (JSON salvo ou 404)
                ├── view.post.ts            # POST /api/wrapped/[usuario]/view (incrementa views)
                └── react.post.ts           # POST /api/wrapped/[usuario]/react (salva reação)
```

---

## 4. Etapas de Implementação (Uma Etapa por Vez)

### Etapa 0 — Setup do Projeto, Banco de Dados e Tipos Compartilhados
- **Objetivo:** Inicializar o projeto Nuxt 4 + TypeScript + Tailwind CSS + `@nuxt/fonts`, configurar `runtimeConfig` e criar o script `supabase/schema.sql` e os tipos em `shared/types/wrapped.ts`.
- **Arquivos:** `package.json`, `nuxt.config.ts`, `app/assets/css/main.css`, `.env.example`, `.gitignore`, `supabase/schema.sql`, `shared/types/wrapped.ts`.
- **Validação:** `npm run dev` sobe sem erros; schema executado no SQL Editor do Supabase; variáveis de ambiente configuradas em `.env`.
- **Commit sugerido:** `chore: setup Nuxt 4, Tailwind, fonts e schema do Supabase`
- **O que aprendi:** O Nuxt 4 separa naturalmente frontend (`app/`), servidor Nitro (`server/`) e tipos compartilhados (`shared/`). O `runtimeConfig` substitui o padrão `NEXT_PUBLIC_` mantendo segredos (`GITHUB_TOKEN` e `SUPABASE_SECRET_KEY`) restritos ao servidor, e o `@nuxt/fonts` + Tailwind v4 simplificam fontes otimizadas e estilização sem configuração pesada.

---

### Etapa 1 — Busca de Dados no Servidor (Recurso #7)
- **Objetivo:** Implementar os módulos server-only que falam com a API do GitHub e com o Supabase, além da função pura de cálculo das 5 métricas (números do ano, top 5 linguagens, repositório destaque, ritmo dos últimos 30 dias/300 eventos e resumo).
- **Arquivos:** `server/utils/supabase.ts`, `server/utils/github.ts`, `server/utils/metrics.ts`.
- **Validação:** Testar a busca de um usuário real do GitHub e verificar que `GITHUB_TOKEN` e `SUPABASE_SECRET_KEY` ficam restritos ao servidor (`runtimeConfig`).
- **Commit sugerido:** `feat: adiciona utilitarios server-only de GitHub, metricas e Supabase`
- **O que aprendi:** No Nuxt/Nitro, tudo dentro de `server/utils/` é auto-importado somente no backend e nunca entra no bundle do navegador. Com `useRuntimeConfig()` acessamos `GITHUB_TOKEN` e `SUPABASE_SECRET_KEY` com segurança, enquanto erros HTTP da API do GitHub (404 para usuário inexistente, 403/429 para rate limit) são convertidos em `createError()` padronizados para o frontend tratar.

---

### Etapa 2 — API Routes no Nitro (Recurso #10)
- **Objetivo:** Criar as rotas de API REST exigidas: `GET /api/wrapped/[usuario]` (retorna o JSON salvo + contagem de reações, ou `404` se não existir) e `POST /api/wrapped/[usuario]/view` (registra visualização usando a função SQL `increment_views` sem condição de corrida).
- **Arquivos:** `server/api/wrapped/[usuario]/index.get.ts`, `server/api/wrapped/[usuario]/view.post.ts`.
- **Validação:** Testar via `curl` ou navegador o retorno `404` para usuário não salvo e `200` com JSON válido após inserção, além do incremento de `views`.
- **Commit sugerido:** `feat: implementa API routes GET wrapped e POST view`
- **O que aprendi:** No Nitro (servidor do Nuxt), os arquivos em `server/api/` usam convenção por método HTTP no sufixo (`index.get.ts` e `view.post.ts`) com `defineEventHandler`, `getRouterParam` e `createError`. Os helpers de `server/utils/` ficam disponíveis automaticamente sem precisar de imports manuais, e o retorno do handler já é serializado como JSON com tipagem inferida para o frontend.

---

### Etapa 3 — Sistema de Cache no Nitro (Recurso #8)
- **Objetivo:** Aplicar cache com `defineCachedFunction` nas chamadas à API do GitHub e `defineCachedEventHandler` no endpoint `/api/ranking`, além de criar helpers de invalidação (`invalidateWrappedCache` e `invalidateRankingCache`) usando `useStorage('cache')`.
- **Arquivos:** `server/utils/cache.ts`, `server/utils/github.ts`, `server/api/ranking.get.ts`.
- **Validação:** Fazer duas chamadas seguidas e comprovar resposta em cache (menor tempo / sem nova chamada ao GitHub) e invalidação efetiva ao atualizar.
- **Commit sugerido:** `feat: adiciona cache Nitro nas chamadas ao GitHub e no ranking`
- **O que aprendi:** O Nitro oferece cache declarativo nativo com `defineCachedFunction` (ideal para funções de busca como a API do GitHub) e `defineCachedEventHandler` (ideal para endpoints como `/api/ranking`, inclusive com `swr: true`). Os itens são persistidos no `useStorage('cache')` organizados por `group` e `name`, permitindo invalidação seletiva quando um Wrapped é atualizado ou recebe reação.

---

### Etapa 4 — Mutações no Servidor / "Server Actions" (Recurso #9)
- **Objetivo:** Implementar os endpoints de mutação com validação Zod:
  - `POST /api/wrapped/generate` (gera ou atualiza um Wrapped buscando do GitHub, calcula métricas, faz upsert no Supabase e invalida cache);
  - `POST /api/wrapped/[usuario]/react` (valida reação `fogo | palmas | uau`, salva em `reactions` e invalida cache).
- **Arquivos:** `server/api/wrapped/generate.post.ts`, `server/api/wrapped/[usuario]/react.post.ts`.
- **Validação:** Testar entradas inválidas (`400`), usuário inexistente no GitHub (`404`), geração com sucesso (`200`) e gravação de reações.
- **Commit sugerido:** `feat: implementa mutacoes de gerar Wrapped e reagir com validacao Zod`
- **O que aprendi:** Enquanto o Next.js usa Server Actions (`'use server'` + `useActionState`), no Nuxt as mutações seguem o modelo REST via Nitro (`*.post.ts` com `readBody` + validação Zod), consumidas no cliente por `$fetch` com estados reativos (`pending`, `error`). Ao finalizar a gravação no Supabase, invalidamos o cache do usuário e do ranking para manter os dados sempre consistentes.

---

### Etapa 5 — Sistema de Layouts e Metadados (Recurso #2)
- **Objetivo:** Criar o layout raiz (`app/layouts/default.vue`) com navegação global, SEO (`useSeoMeta`) e fontes otimizadas (`@nuxt/fonts`), e o layout persistente do player (`app/layouts/player.vue`) cuja barra de progresso e controles não remontam ao trocar de tela.
- **Arquivos:** `app/app.vue`, `app/layouts/default.vue`, `app/layouts/player.vue`.
- **Validação:** Navegar entre diferentes telas do player e confirmar que o layout/barra de progresso persiste sem remontar.
- **Commit sugerido:** `feat: cria layout padrao com SEO/fontes e layout persistente do player`
- **O que aprendi:** No Nuxt, os layouts em `app/layouts/` envolvem o `<NuxtPage />` via `<NuxtLayout>`. Quando páginas compartilham o mesmo layout (como `definePageMeta({ layout: 'player' })` nas 5 telas), o Nuxt não remonta o componente de layout durante a navegação — preservando a barra de progresso e o estado do player (`useState`), além de permitir metadados dinâmicos via `useSeoMeta`.

---

### Etapa 6 — Sistema de Roteamento e Modal de Compartilhar (Recurso #1)
- **Objetivo:** Criar todas as rotas da aplicação:
  - `/` (Home), `/ranking` (Ranking), `/[usuario]` (Capa), `/[usuario]/[tela]` (5 telas: `numeros`, `linguagens`, `destaque`, `ritmo`, `resumo`) e `/[usuario]/compartilhar` (página completa de compartilhamento);
  - Implementar a abertura de "Compartilhar" como **modal interceptado** ao clicar a partir da retrospectiva (atualizando a URL para `/[usuario]/compartilhar` via History API/rota, enquanto o acesso direto/refresh renderiza a página completa).
- **Arquivos:** `app/pages/index.vue`, `app/pages/ranking.vue`, `app/pages/[usuario]/index.vue`, `app/pages/[usuario]/[tela].vue`, `app/pages/[usuario]/compartilhar.vue`, `app/components/ShareModal.vue`, `app/components/ShareCard.vue`.
- **Validação:** Testar acesso direto a cada rota e testar abrir "Compartilhar" como modal vs. recarregar a página em `/[usuario]/compartilhar`.
- **Commit sugerido:** `feat: configura rotas estaticas, dinamicas e modal de compartilhar`
- **O que aprendi:** O roteamento baseado em arquivos em `app/pages/` gera automaticamente rotas estáticas (`/`, `/ranking`) e dinâmicas (`/[usuario]`, `/[usuario]/[tela]`). Para o equivalente à *intercepting route* do Next.js, interceptamos o clique em `<NuxtLink>` para abrir o `ShareModal` via `<Teleport>` atualizando a URL com `history.pushState` (`/[usuario]/compartilhar`), enquanto o acesso direto ou F5 carrega a página completa `compartilhar.vue`.

---

### Etapa 7 — Sistema de Navegação e Player de Stories (Recurso #3)
- **Objetivo:** Construir a experiência completa do player de stories: `<NuxtLink>` entre telas, barra de progresso animada, avanço automático a cada `N` segundos (pausável ao interagir), clique nas laterais (voltar/avançar) e atalhos de teclado (`ArrowLeft`, `ArrowRight`, `Space`) usando `useRouter()`, além do disparo de `POST /api/wrapped/[usuario]/view`.
- **Arquivos:** `app/components/StoryPlayer.vue`, `app/components/ReactionBar.vue`, `app/pages/[usuario]/[tela].vue`.
- **Validação:** Percorrer as 5 telas automaticamente, por clique e pelas setas do teclado; reagir no resumo; testar o botão **"Atualizar"** (rebusca no GitHub e atualiza cache).
- **Commit sugerido:** `feat: implementa player de stories com timer, teclado, reacoes e atualizar`
- **O que aprendi:** O Nuxt combina `<NuxtLink>` para navegação declarativa com `useRouter().push()` para navegação programática (timer automático do story e atalhos `ArrowLeft`/`ArrowRight`). Como o layout `player.vue` não remonta entre telas, `useState('story-progress')` e `useState('story-paused')` mantêm a barra de progresso contínua e sincronizada com o `StoryPlayer`.

---

### Etapa 8 — Server Components / Nuxt Islands (Recurso #6)
- **Objetivo:** Ativar `experimental.componentIslands: true` no `nuxt.config.ts` e implementar Nuxt Server Components (`*.server.vue`) para renderizar partes de leitura pesada/estática exclusivamente no servidor (sem enviar JS ao cliente), mantendo interatividade client-side apenas no formulário, no player e nas reações.
- **Arquivos:** `nuxt.config.ts`, `app/components/WrappedSummaryBadge.server.vue`, `app/components/RankingCard.server.vue`.
- **Validação:** Inspecionar o HTML renderizado e confirmar que os componentes `.server.vue` são servidos como islands do servidor.
- **Commit sugerido:** `feat: adiciona Nuxt Server Components para blocos de leitura`
- **O que aprendi:** Com `experimental.componentIslands: true`, arquivos terminados em `.server.vue` viram Nuxt Server Components: são renderizados exclusivamente no servidor (entregando apenas HTML para o navegador, sem bundle JS do componente), enquanto a interatividade client-side fica isolada em componentes como `GenerateForm`, `StoryPlayer`, `ReactionBar` e `ShareModal`.

---

### Etapa 9 — Loading, Streaming e Blocos Independentes (Recurso #4)
- **Objetivo:** Adicionar `<NuxtLoadingIndicator />` global, skeletons dedicados (`StorySkeleton.vue`) durante o carregamento das telas da retrospectiva e **dois blocos de dados independentes** (`useLazyFetch`) na Home e no Ranking (ex: Mais Vistos e Mais Reagidos), cada um com seu próprio estado de loading sem bloquear o restante da página.
- **Arquivos:** `app/components/StorySkeleton.vue`, `app/components/HomeTopViewed.vue`, `app/components/HomeTopReacted.vue`, `app/pages/index.vue`, `app/pages/ranking.vue`.
- **Validação:** Simular latência na rede (DevTools) e confirmar carregamento progressivo independente dos blocos e skeletons nas telas.
- **Commit sugerido:** `feat: adiciona skeletons e carregamento assincrono independente na Home e Ranking`
- **O que aprendi:** O `useLazyFetch` no Nuxt evita bloquear a navegação enquanto os dados carregam, entregando o equivalente ao `loading.tsx` e `<Suspense>` do Next.js. Cada bloco (`HomeTopViewed` e `HomeTopReacted`) possui sua própria `key`, seu próprio `pending` e seu próprio skeleton, além de `<NuxtLoadingIndicator />` global e `StorySkeleton` nas telas dos stories.

---

### Etapa 10 — Tratamento de Erros (Recurso #5)
- **Objetivo:** Implementar:
  - `app/error.vue` customizado para usuário inexistente (`404`) com botão de voltar para a Home;
  - `<NuxtErrorBoundary>` nas telas da retrospectiva e na Home/Ranking com botão **"Tentar de novo"** para erros de rede ou rate limit (`403` / `429`) da API do GitHub.
- **Arquivos:** `app/error.vue`, `app/pages/[usuario]/index.vue`, `app/pages/[usuario]/[tela].vue`, `server/utils/github.ts`.
- **Validação:** Testar um usuário inexistente (ex: `/usuario-que-nao-existe-xyz-99999`) → tela 404 customizada; simular erro 403/429 → boundary com "Tentar de novo".
- **Commit sugerido:** `feat: implementa pagina 404 customizada e error boundary com retry`
- **O que aprendi:** O Nuxt centraliza erros fatais e de rota em `app/error.vue` (recebendo `NuxtError` e limpando com `clearError({ redirect })`), substituindo `not-found.tsx` e `error.tsx` globais. Para erros recuperáveis em tempo de renderização no cliente, `<NuxtErrorBoundary>` isola a falha e oferece `clearError()` para tentar novamente sem derrubar o layout inteiro.

---

### Etapa 11 — Polimento Visual, README e Deploy na Vercel
- **Objetivo:** Revisar responsividade (mobile + desktop no estilo stories), validar os 10 requisitos ponta a ponta, escrever o `README.md` completo (como rodar, variáveis de ambiente e tabela **Requisito → Arquivo(s)** explicando a adaptação para Nuxt) e publicar na Vercel conectada ao Supabase.
- **Arquivos:** `README.md`, ajustes finais de UI/UX.
- **Validação:** `npm run build` sem erros; app funcionando na URL pública da Vercel; todas as rotas e APIs testadas em produção.
- **Commit sugerido:** `docs: adiciona README completo e ajustes finais para deploy na Vercel`
- **O que aprendi:** O build de produção do Nuxt (`nuxt build`) compila o frontend Vue e o servidor Nitro em `.output/`, pronto para deploy zero-config na Vercel. Documentar o mapeamento entre Next.js e Nuxt no `README.md` consolida a compreensão de como cada recurso arquitetural funciona nos dois ecossistemas.
