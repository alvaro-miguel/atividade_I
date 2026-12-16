<script setup lang="ts">
import type { RankingResponse } from '#shared/types/wrapped'

useSeoMeta({
  title: 'Ranking',
})

const { data: ranking, pending } = await useFetch<RankingResponse>('/api/ranking')
</script>

<template>
  <div class="mx-auto max-w-5xl px-4 sm:px-6 py-12 space-y-10">
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <RankingHeader :year="2026" />

      <NuxtLink
        to="/"
        class="inline-flex items-center justify-center rounded-xl bg-zinc-800 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-700 transition"
      >
        + Gerar novo Wrapped
      </NuxtLink>
    </div>

    <div v-if="pending" class="grid gap-6 md:grid-cols-2">
      <div v-for="n in 2" :key="n" class="h-80 animate-pulse rounded-3xl bg-zinc-900/60" />
    </div>

    <div v-else class="grid gap-8 md:grid-cols-2">
      <!-- Mais vistos -->
      <section class="rounded-3xl border border-zinc-800 bg-zinc-900/40 p-6 space-y-4">
        <h2 class="font-display text-xl font-bold text-white">Mais vistos</h2>
        <div v-if="!ranking?.mostViewed.length" class="text-sm text-zinc-500">
          Nenhum registro ainda.
        </div>
        <div v-else class="space-y-3">
          <NuxtLink
            v-for="(item, idx) in ranking.mostViewed"
            :key="item.id"
            :to="`/${item.username}`"
            class="flex items-center gap-3 rounded-2xl border border-zinc-800/80 bg-zinc-950/70 p-3 hover:border-emerald-400/50 transition"
          >
            <span class="w-6 text-center font-display text-sm font-bold text-zinc-500">
              #{{ idx + 1 }}
            </span>
            <img :src="item.avatarUrl" :alt="item.name" class="h-10 w-10 rounded-xl object-cover" />
            <div class="min-w-0 flex-1">
              <p class="font-semibold text-white truncate">{{ item.name }}</p>
              <p class="text-xs text-zinc-400 truncate">@{{ item.username }}</p>
            </div>
            <span class="rounded-full bg-zinc-800 px-2.5 py-1 text-xs font-semibold text-emerald-300">
              {{ item.views }} views
            </span>
          </NuxtLink>
        </div>
      </section>

      <!-- Mais reagidos -->
      <section class="rounded-3xl border border-zinc-800 bg-zinc-900/40 p-6 space-y-4">
        <h2 class="font-display text-xl font-bold text-white">Mais reagidos</h2>
        <div v-if="!ranking?.mostReacted.length" class="text-sm text-zinc-500">
          Nenhum registro ainda.
        </div>
        <div v-else class="space-y-3">
          <NuxtLink
            v-for="(item, idx) in ranking.mostReacted"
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
    </div>
  </div>
</template>
