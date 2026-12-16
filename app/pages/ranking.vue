<script setup lang="ts">
useSeoMeta({
  title: 'Ranking',
})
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

    <div class="grid gap-8 md:grid-cols-2">
      <HomeTopViewed :limit="10" />
      <HomeTopReacted :limit="10" />
    </div>
  </div>
</template>
