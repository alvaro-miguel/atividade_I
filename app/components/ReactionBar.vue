<script setup lang="ts">
import type { ReactionCounts, ReactionKind } from '#shared/types/wrapped'

const props = defineProps<{
  username: string
  initialReactions: ReactionCounts
}>()

const emit = defineEmits<{
  updated: [reactions: ReactionCounts, totalReactions: number]
}>()

const counts = ref<ReactionCounts>({ ...props.initialReactions })
const pendingKind = ref<ReactionKind | null>(null)
const lastSent = ref<ReactionKind | null>(null)
const errorMessage = ref<string | null>(null)

watch(
  () => props.initialReactions,
  (next) => {
    counts.value = { ...next }
  },
  { deep: true },
)

const REACTION_OPTIONS: Array<{ kind: ReactionKind; emoji: string; label: string }> = [
  { kind: 'fogo', emoji: '🔥', label: 'Fogo' },
  { kind: 'palmas', emoji: '👏', label: 'Palmas' },
  { kind: 'uau', emoji: '😮', label: 'Uau' },
]

async function sendReaction(kind: ReactionKind) {
  if (pendingKind.value) return
  pendingKind.value = kind
  errorMessage.value = null

  try {
    const res = await $fetch<{
      ok: boolean
      reactions: ReactionCounts
      totalReactions: number
    }>(`/api/wrapped/${encodeURIComponent(props.username)}/react`, {
      method: 'POST',
      body: { kind },
    })

    counts.value = res.reactions
    lastSent.value = kind
    emit('updated', res.reactions, res.totalReactions)
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string }
    errorMessage.value =
      fetchErr?.data?.statusMessage || fetchErr?.statusMessage || 'Erro ao enviar reação.'
  } finally {
    pendingKind.value = null
  }
}
</script>

<template>
  <div class="space-y-2">
    <p class="text-xs font-medium text-zinc-400">Deixe sua reação:</p>
    <div class="grid grid-cols-3 gap-2">
      <button
        v-for="option in REACTION_OPTIONS"
        :key="option.kind"
        type="button"
        :disabled="pendingKind !== null"
        class="flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition cursor-pointer disabled:opacity-60"
        :class="
          lastSent === option.kind
            ? 'border-emerald-400/60 bg-emerald-400/15 text-emerald-200'
            : 'border-white/15 bg-white/5 text-white hover:bg-white/10'
        "
        @click.stop="sendReaction(option.kind)"
      >
        <span
          v-if="pendingKind === option.kind"
          class="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
        />
        <span v-else class="text-base">{{ option.emoji }}</span>
        <span>{{ counts[option.kind] }}</span>
      </button>
    </div>
    <p v-if="errorMessage" class="text-xs text-rose-400" role="alert">
      {{ errorMessage }}
    </p>
  </div>
</template>
