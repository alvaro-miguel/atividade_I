<script setup lang="ts">
import {
  STORY_SCREENS,
  type ReactionCounts,
  type StoryScreenSlug,
  type WrappedWithReactions,
} from '#shared/types/wrapped'

definePageMeta({
  layout: 'player',
})

const route = useRoute()
const usuario = computed(() => String(route.params.usuario || ''))
const tela = computed(() => String(route.params.tela || '') as StoryScreenSlug)

if (!STORY_SCREENS.includes(tela.value)) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Tela da retrospectiva não encontrada.',
    fatal: true,
  })
}

const { data: wrapped, status, error, refresh } = useLazyFetch<WrappedWithReactions>(
  () => `/api/wrapped/${encodeURIComponent(usuario.value)}`,
)

watch(
  [status, error, wrapped],
  ([currentStatus, currentError, currentWrapped]) => {
    if (currentStatus === 'error') {
      showError(
        createError({
          statusCode: currentError?.statusCode || 404,
          statusMessage:
            currentError?.statusMessage || `Wrapped não encontrado para "@${usuario.value}".`,
        }),
      )
    } else if (currentStatus === 'success' && !currentWrapped) {
      showError(
        createError({
          statusCode: 404,
          statusMessage: `Wrapped não encontrado para "@${usuario.value}".`,
        }),
      )
    }
  },
  { immediate: true },
)

useSeoMeta({
  title: () => `@${wrapped.value?.username || usuario.value} · ${tela.value}`,
})

const currentIndex = computed(() => STORY_SCREENS.indexOf(tela.value))
const prevScreen = computed(() =>
  currentIndex.value > 0 ? STORY_SCREENS[currentIndex.value - 1] : null,
)
const nextScreen = computed(() =>
  currentIndex.value < STORY_SCREENS.length - 1 ? STORY_SCREENS[currentIndex.value + 1] : null,
)

const showShareModal = ref(false)
const refreshing = ref(false)
const viewedUsers = useState<Record<string, boolean>>('viewed-wrapped-users', () => ({}))

onMounted(async () => {
  const key = usuario.value.toLowerCase()
  if (!viewedUsers.value[key]) {
    viewedUsers.value[key] = true
    try {
      const res = await $fetch<{ ok: boolean; views: number }>(
        `/api/wrapped/${encodeURIComponent(usuario.value)}/view`,
        { method: 'POST' },
      )
      if (wrapped.value) {
        wrapped.value.views = res.views
      }
    } catch {
      // Falha silenciosa no contador de views para não interromper a experiência
    }
  }
})

function handleReactionsUpdated(reactions: ReactionCounts, totalReactions: number) {
  if (!wrapped.value) return
  wrapped.value.reactions = reactions
  wrapped.value.totalReactions = totalReactions
}

async function handleRefreshWrapped() {
  if (refreshing.value) return
  refreshing.value = true
  try {
    await $fetch('/api/wrapped/generate', {
      method: 'POST',
      body: { username: usuario.value, refresh: true },
    })
    await refresh()
  } finally {
    refreshing.value = false
  }
}

function openShareModal() {
  showShareModal.value = true
  if (import.meta.client) {
    window.history.pushState({ modal: 'share' }, '', `/${usuario.value}/compartilhar`)
  }
}

function closeShareModal() {
  showShareModal.value = false
  if (import.meta.client && window.location.pathname.endsWith('/compartilhar')) {
    window.history.pushState({}, '', `/${usuario.value}/${tela.value}`)
  }
}
</script>

<template>
  <StorySkeleton v-if="(status === 'idle' || status === 'pending') && !wrapped" />

  <StoryPlayer
    v-else-if="wrapped"
    :username="wrapped.username"
    :current-screen="tela"
    :disable-auto-advance="tela === 'resumo' || showShareModal"
  >
    <div class="flex-1 flex flex-col justify-between p-6">
      <!-- Tela 1: Números do ano -->
      <section v-if="tela === 'numeros'" class="my-auto space-y-6">
        <div class="space-y-2">
          <p class="text-xs font-semibold uppercase tracking-widest text-emerald-400">
            01 · Números do ano
          </p>
          <h1 class="font-display text-3xl font-bold text-white">
            Um ano inteiro de código público
          </h1>
        </div>

        <div class="grid gap-3">
          <div class="rounded-2xl border border-white/10 bg-white/5 p-5">
            <p class="text-xs uppercase tracking-wider text-zinc-400">Repositórios públicos</p>
            <p class="font-display text-4xl font-bold text-emerald-300 mt-1">
              {{ wrapped.data.publicRepos }}
            </p>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p class="text-xs uppercase tracking-wider text-zinc-400">Estrelas</p>
              <p class="font-display text-3xl font-bold text-amber-300 mt-1">
                {{ wrapped.data.totalStars }}
              </p>
            </div>
            <div class="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p class="text-xs uppercase tracking-wider text-zinc-400">Seguidores</p>
              <p class="font-display text-3xl font-bold text-cyan-300 mt-1">
                {{ wrapped.data.followers }}
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- Tela 2: Linguagens -->
      <section v-else-if="tela === 'linguagens'" class="my-auto space-y-6">
        <div class="space-y-2">
          <p class="text-xs font-semibold uppercase tracking-widest text-cyan-400">
            02 · Linguagens
          </p>
          <h1 class="font-display text-3xl font-bold text-white">
            Seu top 5 de linguagens principais
          </h1>
        </div>

        <div
          v-if="wrapped.data.topLanguages.length === 0"
          class="rounded-2xl bg-white/5 p-6 text-sm text-zinc-400"
        >
          Nenhuma linguagem principal detectada nos repositórios públicos.
        </div>

        <div v-else class="space-y-3">
          <div
            v-for="(lang, idx) in wrapped.data.topLanguages"
            :key="lang.name"
            class="space-y-1.5 rounded-2xl border border-white/10 bg-white/5 p-3.5"
          >
            <div class="flex items-center justify-between text-sm">
              <span class="font-semibold text-white">#{{ idx + 1 }} {{ lang.name }}</span>
              <span class="text-xs text-zinc-300">
                {{ lang.count }} repos ({{ lang.percentage }}%)
              </span>
            </div>
            <div class="h-2 overflow-hidden rounded-full bg-white/10">
              <div
                class="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                :style="{ width: `${Math.max(8, lang.percentage)}%` }"
              />
            </div>
          </div>
        </div>
      </section>

      <!-- Tela 3: Repositório destaque -->
      <section v-else-if="tela === 'destaque'" class="my-auto space-y-6">
        <div class="space-y-2">
          <p class="text-xs font-semibold uppercase tracking-widest text-amber-400">
            03 · Repositório destaque
          </p>
          <h1 class="font-display text-3xl font-bold text-white">
            O projeto que mais brilhou
          </h1>
        </div>

        <div
          v-if="!wrapped.data.featuredRepo"
          class="rounded-2xl bg-white/5 p-6 text-sm text-zinc-400"
        >
          Nenhum repositório público encontrado para destacar.
        </div>

        <div
          v-else
          class="rounded-3xl border border-amber-400/30 bg-gradient-to-br from-amber-500/15 via-zinc-900 to-zinc-950 p-6 space-y-4"
        >
          <div class="flex items-start justify-between gap-3">
            <h2 class="font-display text-2xl font-bold text-white break-all">
              {{ wrapped.data.featuredRepo.name }}
            </h2>
            <span class="shrink-0 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-300">
              ⭐ {{ wrapped.data.featuredRepo.stars }}
            </span>
          </div>

          <p class="text-sm text-zinc-300">
            {{ wrapped.data.featuredRepo.description || 'Sem descrição cadastrada no GitHub.' }}
          </p>

          <div class="flex items-center justify-between pt-2 text-xs text-zinc-400">
            <span>{{ wrapped.data.featuredRepo.language || 'Multilinguagem' }}</span>
            <a
              :href="wrapped.data.featuredRepo.url"
              target="_blank"
              rel="noopener noreferrer"
              class="font-semibold text-amber-300 hover:underline"
            >
              Ver no GitHub ↗
            </a>
          </div>
        </div>
      </section>

      <!-- Tela 4: Ritmo -->
      <section v-else-if="tela === 'ritmo'" class="my-auto space-y-6">
        <div class="space-y-2">
          <p class="text-xs font-semibold uppercase tracking-widest text-fuchsia-400">
            04 · Ritmo de atividade
          </p>
          <h1 class="font-display text-3xl font-bold text-white">
            Quando o código mais aconteceu
          </h1>
        </div>

        <div class="grid gap-3">
          <div class="rounded-2xl border border-white/10 bg-white/5 p-5">
            <p class="text-xs uppercase tracking-wider text-zinc-400">Dia mais ativo</p>
            <p class="font-display text-2xl font-bold text-fuchsia-300 mt-1">
              {{ wrapped.data.rhythm.busiestDay }}
            </p>
            <p class="text-xs text-zinc-400 mt-1">
              {{ wrapped.data.rhythm.busiestDayCount }} eventos recentes
            </p>
          </div>

          <div class="rounded-2xl border border-white/10 bg-white/5 p-5">
            <p class="text-xs uppercase tracking-wider text-zinc-400">Faixa de horário favorita</p>
            <p class="font-display text-2xl font-bold text-violet-300 mt-1">
              {{ wrapped.data.rhythm.busiestTimeSlot }}
            </p>
            <p class="text-xs text-zinc-400 mt-1">
              {{ wrapped.data.rhythm.busiestTimeSlotCount }} eventos nessa faixa
            </p>
          </div>
        </div>

        <p class="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3 text-xs text-zinc-400">
          Nota: a API pública de eventos do GitHub retorna apenas os últimos
          <strong class="text-zinc-200">30 dias</strong> (no máximo
          <strong class="text-zinc-200">300 eventos</strong>). Foram analisados
          {{ wrapped.data.rhythm.totalEventsAnalyzed }} eventos.
        </p>
      </section>

      <!-- Tela 5: Resumo -->
      <section v-else class="my-auto space-y-4">
        <div class="space-y-1">
          <p class="text-xs font-semibold uppercase tracking-widest text-emerald-400">
            05 · Resumo {{ wrapped.year }}
          </p>
          <h1 class="font-display text-2xl font-bold text-white">
            Pronto para compartilhar!
          </h1>
        </div>

        <div class="rounded-2xl border border-white/15 bg-white/5 p-4 space-y-3 text-sm">
          <div class="flex items-center gap-3">
            <img
              :src="wrapped.data.avatarUrl"
              :alt="wrapped.data.name"
              class="h-12 w-12 rounded-xl object-cover"
            />
            <div class="min-w-0 flex-1">
              <p class="font-display font-bold text-white truncate">{{ wrapped.data.name }}</p>
              <p class="text-xs text-zinc-400 truncate">@{{ wrapped.username }}</p>
            </div>
            <span class="text-xs text-zinc-400">👁️ {{ wrapped.views }}</span>
          </div>

          <div class="grid grid-cols-3 gap-2 text-center">
            <div class="rounded-xl bg-black/30 p-2.5">
              <p class="font-bold text-white">{{ wrapped.data.publicRepos }}</p>
              <p class="text-[11px] text-zinc-400">Repos</p>
            </div>
            <div class="rounded-xl bg-black/30 p-2.5">
              <p class="font-bold text-amber-300">{{ wrapped.data.totalStars }}</p>
              <p class="text-[11px] text-zinc-400">Estrelas</p>
            </div>
            <div class="rounded-xl bg-black/30 p-2.5">
              <p class="font-bold text-cyan-300">{{ wrapped.data.topLanguages[0]?.name || '—' }}</p>
              <p class="text-[11px] text-zinc-400">Top Lang</p>
            </div>
          </div>
        </div>

        <ReactionBar
          :username="wrapped.username"
          :initial-reactions="wrapped.reactions"
          @updated="handleReactionsUpdated"
        />

        <div class="flex gap-2">
          <NuxtLink
            :to="`/${wrapped.username}/compartilhar`"
            class="flex-1 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-4 py-3 text-center text-sm font-bold text-zinc-950 hover:brightness-105 transition"
            @click.prevent="openShareModal"
          >
            Compartilhar
          </NuxtLink>

          <button
            type="button"
            :disabled="refreshing"
            class="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs font-semibold text-zinc-200 hover:bg-white/10 transition cursor-pointer disabled:opacity-50"
            @click.stop="handleRefreshWrapped"
          >
            {{ refreshing ? 'Atualizando...' : 'Atualizar' }}
          </button>
        </div>
      </section>

      <!-- Navegação entre telas -->
      <footer class="pt-4 space-y-2">
        <div class="flex items-center justify-between gap-3">
          <NuxtLink
            v-if="prevScreen"
            :to="`/${wrapped.username}/${prevScreen}`"
            class="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:bg-white/10 transition"
          >
            ← Anterior
          </NuxtLink>
          <NuxtLink
            v-else
            :to="`/${wrapped.username}`"
            class="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:bg-white/10 transition"
          >
            ← Capa
          </NuxtLink>

          <NuxtLink
            v-if="nextScreen"
            :to="`/${wrapped.username}/${nextScreen}`"
            class="rounded-xl bg-white px-5 py-2.5 text-xs font-bold text-zinc-950 hover:bg-zinc-200 transition"
          >
            Próxima →
          </NuxtLink>
          <NuxtLink
            v-else
            to="/ranking"
            class="rounded-xl bg-white px-5 py-2.5 text-xs font-bold text-zinc-950 hover:bg-zinc-200 transition"
          >
            Ver Ranking →
          </NuxtLink>
        </div>

        <p class="text-center text-[11px] text-zinc-500">
          Dica: clique nas laterais ou use as setas ← → e Espaço para pausar
        </p>
      </footer>

      <ShareModal :open="showShareModal" :wrapped="wrapped" @close="closeShareModal" />
    </div>
  </StoryPlayer>
</template>
