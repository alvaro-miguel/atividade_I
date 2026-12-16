<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{
  error: NuxtError
}>()

const route = useRoute()

const isNotFound = computed(() => props.error.statusCode === 404)
const isRateLimit = computed(
  () => props.error.statusCode === 429 || props.error.statusCode === 403,
)

function handleGoHome() {
  clearError({ redirect: '/' })
}

function handleRetry() {
  clearError({ redirect: route.fullPath || '/' })
}
</script>

<template>
  <div class="min-h-screen bg-zinc-950 text-zinc-50 flex items-center justify-center p-6">
    <div
      class="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900/70 p-8 text-center shadow-2xl space-y-6"
    >
      <div
        class="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl text-2xl"
        :class="
          isNotFound
            ? 'bg-amber-500/15 text-amber-300'
            : 'bg-rose-500/15 text-rose-300'
        "
      >
        {{ isNotFound ? '404' : isRateLimit ? '⏳' : '⚠️' }}
      </div>

      <div class="space-y-2">
        <h1 class="font-display text-2xl font-bold text-white">
          <template v-if="isNotFound">Wrapped não encontrado</template>
          <template v-else-if="isRateLimit">Limite da API do GitHub atingido</template>
          <template v-else>Algo deu errado</template>
        </h1>

        <p class="text-sm text-zinc-400">
          {{
            error.statusMessage ||
            error.message ||
            'Não foi possível carregar este conteúdo no momento.'
          }}
        </p>
      </div>

      <div class="flex flex-col sm:flex-row gap-3 justify-center">
        <button
          v-if="!isNotFound"
          type="button"
          class="rounded-xl bg-emerald-400 px-5 py-3 text-sm font-bold text-zinc-950 hover:brightness-105 transition cursor-pointer"
          @click="handleRetry"
        >
          Tentar de novo
        </button>

        <button
          type="button"
          class="rounded-xl border border-zinc-700 bg-zinc-800 px-5 py-3 text-sm font-semibold text-white hover:bg-zinc-700 transition cursor-pointer"
          @click="handleGoHome"
        >
          Voltar para o início
        </button>
      </div>
    </div>
  </div>
</template>
