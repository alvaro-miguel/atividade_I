<script setup lang="ts">
defineProps<{
  name: string
  username: string
  avatarUrl: string
  bio: string | null
  year: number
}>()
</script>

<template>
  <div class="space-y-5 text-center">
    <div
      class="inline-flex items-center gap-2 rounded-full bg-emerald-400/15 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-emerald-300"
    >
      GitHub Wrapped {{ year }}
    </div>

    <div class="flex justify-center">
      <img
        :src="avatarUrl"
        :alt="name"
        class="h-28 w-28 rounded-3xl border-2 border-emerald-400/60 object-cover shadow-xl"
      />
    </div>

    <div class="space-y-2">
      <h1 class="font-display text-3xl sm:text-4xl font-bold text-white">
        {{ name }}
      </h1>
      <p class="text-sm font-medium text-emerald-400">@{{ username }}</p>
      <p v-if="bio" class="mx-auto max-w-md text-sm text-zinc-400">
        {{ bio }}
      </p>
    </div>
  </div>
</template>
