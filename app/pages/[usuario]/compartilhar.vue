<script setup lang="ts">
import type { WrappedWithReactions } from '#shared/types/wrapped'

const route = useRoute()
const usuario = computed(() => String(route.params.usuario || ''))

const { data: wrapped } = await useFetch<WrappedWithReactions>(
  () => `/api/wrapped/${encodeURIComponent(usuario.value)}`,
)

if (!wrapped.value) {
  throw createError({
    statusCode: 404,
    statusMessage: `Wrapped não encontrado para "@${usuario.value}".`,
    fatal: true,
  })
}

useSeoMeta({
  title: () => `Compartilhar @${wrapped.value?.username || usuario.value}`,
})
</script>

<template>
  <div v-if="wrapped" class="mx-auto max-w-2xl px-4 py-12 flex flex-col items-center space-y-6">
    <div class="text-center space-y-1">
      <h1 class="font-display text-2xl font-bold text-white">Compartilhar Wrapped</h1>
      <p class="text-sm text-zinc-400">Link público da retrospectiva de @{{ wrapped.username }}</p>
    </div>

    <ShareCard :wrapped="wrapped" />

    <div class="flex items-center gap-4 text-sm">
      <NuxtLink :to="`/${wrapped.username}`" class="text-zinc-400 hover:text-white transition">
        ← Voltar para a capa
      </NuxtLink>
      <NuxtLink :to="`/${wrapped.username}/resumo`" class="text-emerald-400 hover:text-emerald-300 transition">
        Ir para o resumo →
      </NuxtLink>
    </div>
  </div>
</template>
