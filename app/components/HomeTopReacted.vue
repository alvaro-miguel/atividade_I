<script setup lang="ts">
import type { RankingResponse } from '#shared/types/wrapped'

const props = withDefaults(
  defineProps<{
    limit?: number
  }>(),
  {
    limit: 6,
  },
)

const { data: ranking, pending, error, refresh } = useLazyFetch<RankingResponse>('/api/ranking', {
  key: 'ranking-most-reacted',
})

const items = computed(() => (ranking.value?.mostReacted ?? []).slice(0, props.limit))
</script>

<template>
  <section class="rounded-3xl border border-zinc-800 bg-zinc-900/40 p-6 space-y-4">
    <div class="flex items-center justify-between">
      <h2 class="font-display text-xl font-bold text-white">Mais reagidos</h2>
      <span class="text-xs text-zinc-500">Top {{ limit }}</span>
    </div>

    <div v-if="pending" class="space-y-3">
      <div v-for="n in 3" :key="n" class="h-16 animate-pulse rounded-2xl bg-zinc-800/60" />
    </div>

    <div
      v-else-if="error"
      class="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300 space-y-2"
    >
      <p>Não foi possível carregar os mais reagidos.</p>
      <button
        type="button"
        class="rounded-lg bg-rose-500/20 px-3 py-1 text-xs font-semibold hover:bg-rose-500/30 transition cursor-pointer"
        @click="() => refresh()"
      >
        Tentar de novo
      </button>
    </div>

    <div v-else-if="items.length === 0" class="text-sm text-zinc-500">
      Nenhuma reação registrada ainda.
    </div>

    <div v-else class="space-y-3">
      <NuxtLink
        v-for="(item, idx) in items"
        :key="item.id"
        :to="`/${item.username}`"
        class="flex items-center gap-3 rounded-2xl border border-zinc-800/80 bg-zinc-950/70 p-3 hover:border-fuchsia-400/50 transition"
      >
        <span class="w-6 text-center font-display text-sm font-bold text-zinc-500">
          #{{ idx + 1 }}
        </span>
        <img :src="item.avatarUrl" :alt="item.name" class="h-10 w-10 rounded-xl object-cover" />
        <div class="min-w-0 flex-1">
          <p class="font-semibold text-white truncate">{{ item.name }}</p>
          <p class="text-xs text-zinc-400 truncate">@{{ item.username }}</p>
        </div>
        <span class="rounded-full bg-zinc-800 px-2.5 py-1 text-xs font-semibold text-fuchsia-300">
          {{ item.totalReactions }} reações
        </span>
      </NuxtLink>
    </div>
  </section>
</template>
