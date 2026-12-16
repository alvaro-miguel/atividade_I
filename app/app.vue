<script setup lang="ts">
useSeoMeta({
  titleTemplate: (titleChunk) =>
    titleChunk ? `${titleChunk} · GitHub Wrapped 2026` : 'GitHub Wrapped 2026',
  description:
    'Transforme a atividade pública de qualquer dev no GitHub em uma retrospectiva interativa no estilo stories.',
  ogTitle: 'GitHub Wrapped 2026',
  ogDescription:
    'Sua retrospectiva do GitHub em telas estilo stories, com linguagens, estrelas e ritmo de atividade.',
})
</script>

<template>
  <div>
    <NuxtLoadingIndicator color="#34d399" :height="3" />
    <NuxtLayout>
      <NuxtErrorBoundary>
        <NuxtPage />
        <template #error="{ error, clearError }">
          <div class="mx-auto max-w-md px-4 py-16 text-center space-y-4">
            <h2 class="font-display text-2xl font-bold text-white">
              Erro ao renderizar a página
            </h2>
            <p class="text-sm text-zinc-400">
              {{ error?.message || 'Ocorreu uma falha inesperada.' }}
            </p>
            <button
              type="button"
              class="rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-bold text-zinc-950 hover:brightness-105 transition cursor-pointer"
              @click="clearError()"
            >
              Tentar de novo
            </button>
          </div>
        </template>
      </NuxtErrorBoundary>
    </NuxtLayout>
  </div>
</template>
