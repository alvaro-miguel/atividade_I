<script setup lang="ts">
import type { WrappedWithReactions } from '#shared/types/wrapped'

const route = useRoute()
const usuario = computed(() => String(route.params.usuario || ''))

const { data: wrapped, refresh } = await useFetch<WrappedWithReactions>(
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
  title: () => `${wrapped.value?.data.name || usuario.value} · Capa`,
})

const refreshing = ref(false)
const refreshError = ref<string | null>(null)
const showShareModal = ref(false)

async function handleRefreshData() {
  refreshing.value = true
  refreshError.value = null
  try {
    await $fetch('/api/wrapped/generate', {
      method: 'POST',
      body: { username: usuario.value, refresh: true },
    })
    await refresh()
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string }
    refreshError.value =
      fetchErr?.data?.statusMessage || fetchErr?.statusMessage || 'Erro ao atualizar dados.'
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
    window.history.pushState({}, '', `/${usuario.value}`)
  }
}
</script>

<template>
  <div v-if="wrapped" class="mx-auto max-w-2xl px-4 py-14 sm:py-20">
    <div
      class="relative overflow-hidden rounded-3xl border border-zinc-800 bg-gradient-to-b from-zinc-900 via-zinc-950 to-black p-8 sm:p-12 text-center shadow-2xl space-y-6"
    >
      <WrappedSummaryBadge
        :name="wrapped.data.name"
        :username="wrapped.username"
        :avatar-url="wrapped.data.avatarUrl"
        :bio="wrapped.data.bio"
        :year="wrapped.year"
      />

      <div class="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <NuxtLink
          :to="`/${wrapped.username}/numeros`"
          class="w-full sm:w-auto rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-8 py-3.5 text-sm font-bold text-zinc-950 shadow-lg hover:brightness-105 transition"
        >
          Começar retrospectiva →
        </NuxtLink>

        <NuxtLink
          :to="`/${wrapped.username}/compartilhar`"
          class="w-full sm:w-auto rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-3.5 text-sm font-semibold text-zinc-200 hover:bg-zinc-800 transition"
          @click.prevent="openShareModal"
        >
          Compartilhar
        </NuxtLink>

        <button
          type="button"
          :disabled="refreshing"
          class="w-full sm:w-auto rounded-xl border border-zinc-800 bg-zinc-950 px-5 py-3.5 text-sm font-semibold text-zinc-300 hover:bg-zinc-900 transition disabled:opacity-50 cursor-pointer"
          @click="handleRefreshData"
        >
          {{ refreshing ? 'Atualizando...' : 'Atualizar dados' }}
        </button>
      </div>

      <p v-if="refreshError" class="text-xs text-rose-400">
        {{ refreshError }}
      </p>

      <p class="text-xs text-zinc-500">
        👁️ {{ wrapped.views }} visualizações · 🔥 {{ wrapped.totalReactions }} reações
      </p>
    </div>

    <ShareModal :open="showShareModal" :wrapped="wrapped" @close="closeShareModal" />
  </div>
</template>
