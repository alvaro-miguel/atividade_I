<script setup lang="ts">
const username = ref('')
const pending = ref(false)
const errorMessage = ref<string | null>(null)

async function handleSubmit() {
  const clean = username.value.trim().replace(/^@/, '')
  if (!clean) {
    errorMessage.value = 'Digite um nome de usuário do GitHub.'
    return
  }

  pending.value = true
  errorMessage.value = null

  try {
    const response = await $fetch<{ wrapped: { username: string } }>('/api/wrapped/generate', {
      method: 'POST',
      body: { username: clean },
    })

    await navigateTo(`/${response.wrapped.username}`)
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string; message?: string }; statusMessage?: string }
    errorMessage.value =
      fetchErr?.data?.statusMessage ||
      fetchErr?.data?.message ||
      fetchErr?.statusMessage ||
      'Não foi possível gerar o Wrapped. Tente novamente.'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <form class="w-full max-w-xl space-y-3" @submit.prevent="handleSubmit">
    <div
      class="flex flex-col sm:flex-row gap-2.5 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-2 shadow-xl focus-within:border-emerald-400/70 transition"
    >
      <div class="flex flex-1 items-center gap-2 px-3">
        <span class="text-zinc-500 font-semibold select-none">@</span>
        <input
          v-model="username"
          type="text"
          name="username"
          autocomplete="off"
          autocapitalize="none"
          spellcheck="false"
          placeholder="ex: torvalds, gaearon, octocat..."
          :disabled="pending"
          class="w-full bg-transparent py-2.5 text-base text-white placeholder:text-zinc-500 focus:outline-none disabled:opacity-60"
        />
      </div>

      <button
        type="submit"
        :disabled="pending"
        class="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 px-6 py-3 text-sm font-bold text-zinc-950 shadow-lg hover:brightness-105 active:scale-[0.99] transition disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
      >
        <span v-if="pending" class="h-4 w-4 animate-spin rounded-full border-2 border-zinc-950 border-t-transparent" />
        <span>{{ pending ? 'Gerando...' : 'Gerar Wrapped' }}</span>
      </button>
    </div>

    <p v-if="errorMessage" class="text-sm text-rose-400 px-1" role="alert">
      {{ errorMessage }}
    </p>
  </form>
</template>
