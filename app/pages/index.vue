<script setup lang="ts">
import type { RankingResponse } from '#shared/types/wrapped'

useSeoMeta({
  title: 'Início',
})

const { data: ranking, pending } = await useFetch<RankingResponse>('/api/ranking')
</script>

<template>
  <div class="mx-auto max-w-5xl px-4 sm:px-6 py-12 sm:py-20 space-y-16">
    <!-- Hero -->
    <section class="flex flex-col items-center text-center space-y-6">
      <span
        class="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-emerald-300"
      >
        Retrospectiva 2026 · Estilo Stories
      </span>

      <h1 class="font-display text-4xl sm:text-6xl font-bold tracking-tight text-white max-w-3xl">
        Seu ano no GitHub em
        <span class="bg-gradient-to-r from-emerald-400 via-cyan-300 to-fuchsia-400 bg-clip-text text-transparent">
          5 telas interativas
        </span>
      </h1>

      <p class="max-w-xl text-base sm:text-lg text-zinc-400">
        Digite qualquer usuário do GitHub para gerar um Wrapped com estrelas, linguagens mais usadas,
        repositório destaque e ritmo de atividade.
      </p>

      <GenerateForm />
    </section>

    <!-- Lista dos Wrappeds mais vistos -->
    <section class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="font-display text-2xl font-bold text-white">Wrappeds mais vistos</h2>
          <p class="text-sm text-zinc-400">Explore retrospectivas recentes geradas pela comunidade</p>
        </div>
        <NuxtLink
          to="/ranking"
          class="text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition"
        >
          Ver ranking completo →
        </NuxtLink>
      </div>

      <div v-if="pending" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div
          v-for="n in 3"
          :key="n"
          class="h-28 animate-pulse rounded-2xl border border-zinc-800 bg-zinc-900/50"
        />
      </div>

      <div
        v-else-if="!ranking || ranking.mostViewed.length === 0"
        class="rounded-2xl border border-dashed border-zinc-800 p-8 text-center text-sm text-zinc-400"
      >
        Nenhum Wrapped gerado ainda. Seja o primeiro digitando seu usuário acima!
      </div>

      <div v-else class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <NuxtLink
          v-for="item in ranking.mostViewed.slice(0, 6)"
          :key="item.id"
          :to="`/${item.username}`"
          class="group flex items-center gap-4 rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-4 hover:border-emerald-400/50 hover:bg-zinc-900 transition"
        >
          <img
            :src="item.avatarUrl"
            :alt="item.name"
            class="h-14 w-14 rounded-xl object-cover border border-zinc-700"
          />
          <div class="min-w-0 flex-1">
            <p class="font-display font-bold text-white truncate group-hover:text-emerald-300 transition">
              {{ item.name }}
            </p>
            <p class="text-xs text-zinc-400 truncate">@{{ item.username }}</p>
            <div class="mt-1.5 flex items-center gap-3 text-xs text-zinc-400">
              <span>👁️ {{ item.views }}</span>
              <span>⭐ {{ item.totalStars }}</span>
              <span>🔥 {{ item.totalReactions }}</span>
            </div>
          </div>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
