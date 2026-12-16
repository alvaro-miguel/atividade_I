<script setup lang="ts">
defineProps<{
  year: number
}>()
</script>

<template>
  <div>
    <span class="text-xs font-semibold uppercase tracking-widest text-emerald-400">
      Comunidade
    </span>
    <h1 class="font-display text-3xl sm:text-4xl font-bold text-white mt-1">
      Ranking GitHub Wrapped
    </h1>
    <p class="text-sm text-zinc-400 mt-1">
      Os perfis mais visitados e mais reagidos em {{ year }}.
    </p>
  </div>
</template>
