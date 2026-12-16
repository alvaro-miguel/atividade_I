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
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
