<script setup lang="ts">
import type { WrappedWithReactions } from '#shared/types/wrapped'

const props = defineProps<{
  open: boolean
  wrapped: WrappedWithReactions
}>()

const emit = defineEmits<{
  close: []
}>()

function onKeyDown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.open) {
    emit('close')
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Compartilhar GitHub Wrapped"
      @click.self="emit('close')"
    >
      <div class="relative w-full max-w-md space-y-3">
        <div class="flex justify-end">
          <button
            type="button"
            class="rounded-full bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 transition cursor-pointer"
            @click="emit('close')"
          >
            Fechar ✕
          </button>
        </div>

        <ShareCard :wrapped="wrapped" />
      </div>
    </div>
  </Teleport>
</template>
