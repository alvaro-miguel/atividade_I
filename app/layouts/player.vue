<script setup lang="ts">
import { STORY_SCREENS } from '#shared/types/wrapped'

const route = useRoute()

const usuario = computed(() => String(route.params.usuario || ''))
const currentTela = computed(() => String(route.params.tela || ''))

const currentIndex = computed(() => {
  const idx = STORY_SCREENS.indexOf(currentTela.value as (typeof STORY_SCREENS)[number])
  return idx >= 0 ? idx : 0
})

// Estado compartilhado da barra de progresso para que ela não remonte entre telas
const storyProgress = useState<number>('story-progress', () => 0)
const isStoryPaused = useState<boolean>('story-paused', () => false)
</script>

<template>
  <div class="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col items-center justify-center p-2 sm:p-6">
    <div
      class="relative flex w-full max-w-md min-h-[640px] sm:min-h-[720px] flex-col overflow-hidden rounded-3xl border border-zinc-800 bg-gradient-to-b from-zinc-900 via-zinc-950 to-black shadow-2xl"
    >
      <!-- Barra de progresso persistente no topo (não remonta ao trocar de tela) -->
      <header class="relative z-20 px-4 pt-4 pb-2 space-y-3">
        <div class="grid grid-cols-5 gap-1.5" role="progressbar" :aria-valuenow="currentIndex + 1" aria-valuemin="1" :aria-valuemax="STORY_SCREENS.length">
          <NuxtLink
            v-for="(screen, idx) in STORY_SCREENS"
            :key="screen"
            :to="`/${usuario}/${screen}`"
            class="group relative h-1.5 overflow-hidden rounded-full bg-white/20"
            :aria-label="`Ir para tela ${screen}`"
          >
            <div
              class="h-full rounded-full bg-white transition-all duration-150"
              :style="{
                width:
                  idx < currentIndex
                    ? '100%'
                    : idx === currentIndex
                      ? `${Math.min(100, Math.max(8, storyProgress))}%`
                      : '0%',
              }"
            />
          </NuxtLink>
        </div>

        <div class="flex items-center justify-between text-xs text-zinc-300">
          <NuxtLink
            :to="`/${usuario}`"
            class="flex items-center gap-2 font-medium hover:text-white transition"
          >
            <span class="inline-block h-2 w-2 rounded-full bg-emerald-400" />
            <span>@{{ usuario }}</span>
          </NuxtLink>

          <div class="flex items-center gap-2">
            <button
              type="button"
              class="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:bg-white/20 transition"
              @click="isStoryPaused = !isStoryPaused"
            >
              {{ isStoryPaused ? 'Retomar' : 'Pausar' }}
            </button>
            <NuxtLink
              to="/"
              class="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:bg-white/20 transition"
              aria-label="Fechar retrospectiva"
            >
              ✕
            </NuxtLink>
          </div>
        </div>
      </header>

      <!-- Conteúdo da tela atual da retrospectiva -->
      <div class="relative flex-1 flex flex-col">
        <slot />
      </div>
    </div>
  </div>
</template>
