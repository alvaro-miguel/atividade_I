<script setup lang="ts">
import type { WrappedWithReactions } from '#shared/types/wrapped'

const props = defineProps<{
  wrapped: WrappedWithReactions
}>()

const copied = ref(false)
const requestUrl = useRequestURL()

const shareUrl = computed(() => `${requestUrl.origin}/${props.wrapped.username}`)

async function copyShareLink() {
  if (!import.meta.client) return
  try {
    await navigator.clipboard.writeText(shareUrl.value)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 2500)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div
    class="w-full max-w-md rounded-3xl border border-white/15 bg-gradient-to-br from-zinc-900 via-zinc-950 to-emerald-950/60 p-6 shadow-2xl space-y-5"
  >
    <div class="flex items-center gap-4">
      <img
        :src="wrapped.data.avatarUrl"
        :alt="wrapped.data.name"
        class="h-16 w-16 rounded-2xl border border-white/20 object-cover"
      />
      <div class="min-w-0">
        <p class="text-xs font-semibold uppercase tracking-widest text-emerald-400">
          GitHub Wrapped {{ wrapped.year }}
        </p>
        <h2 class="font-display text-xl font-bold text-white truncate">
          {{ wrapped.data.name }}
        </h2>
        <p class="text-sm text-zinc-400 truncate">@{{ wrapped.username }}</p>
      </div>
    </div>

    <div class="grid grid-cols-3 gap-2.5 text-center">
      <div class="rounded-2xl bg-white/5 p-3">
        <p class="font-display text-xl font-bold text-white">{{ wrapped.data.publicRepos }}</p>
        <p class="text-[11px] text-zinc-400">Repos</p>
      </div>
      <div class="rounded-2xl bg-white/5 p-3">
        <p class="font-display text-xl font-bold text-amber-300">{{ wrapped.data.totalStars }}</p>
        <p class="text-[11px] text-zinc-400">Estrelas</p>
      </div>
      <div class="rounded-2xl bg-white/5 p-3">
        <p class="font-display text-xl font-bold text-cyan-300">{{ wrapped.data.followers }}</p>
        <p class="text-[11px] text-zinc-400">Seguidores</p>
      </div>
    </div>

    <div class="rounded-2xl bg-white/5 p-3.5 text-sm space-y-1">
      <p class="text-xs text-zinc-400">Linguagem principal &amp; ritmo</p>
      <p class="font-semibold text-white">
        {{ wrapped.data.topLanguages[0]?.name || 'Sem linguagem definida' }} ·
        {{ wrapped.data.rhythm.busiestDay }}
      </p>
      <p class="text-xs text-zinc-400">
        🔥 {{ wrapped.reactions.fogo }} · 👏 {{ wrapped.reactions.palmas }} · 😮 {{ wrapped.reactions.uau }}
        · 👁️ {{ wrapped.views }} views
      </p>
    </div>

    <div class="flex flex-col gap-2">
      <button
        type="button"
        class="w-full rounded-xl bg-emerald-400 px-4 py-3 text-sm font-bold text-zinc-950 hover:brightness-105 transition cursor-pointer"
        @click="copyShareLink"
      >
        {{ copied ? 'Link copiado!' : 'Copiar link público' }}
      </button>

      <a
        :href="wrapped.data.profileUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-center text-sm font-semibold text-zinc-200 hover:bg-white/10 transition"
      >
        Abrir perfil no GitHub ↗
      </a>
    </div>
  </div>
</template>
