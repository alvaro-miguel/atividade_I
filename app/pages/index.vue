<script setup lang="ts">
useSeoMeta({
  title: 'Início',
})
</script>

<template>
  <div class="mx-auto max-w-5xl px-4 sm:px-6 py-12 sm:py-20 space-y-16">
    <!-- Hero -->
    <section class="flex flex-col items-center text-center space-y-6">
      <span
        class="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-emerald-300"
      >
        Retrospectiva 2026 · Estilo Stories
      </span>

      <h1 class="font-display text-4xl sm:text-6xl font-bold tracking-tight text-white max-w-3xl">
        Seu ano no GitHub em
        <span class="bg-gradient-to-r from-emerald-400 via-cyan-300 to-fuchsia-400 bg-clip-text text-transparent">
          5 telas interativas
        </span>
      </h1>

      <p class="max-w-xl text-base sm:text-lg text-zinc-400">
        Digite qualquer usuário do GitHub para gerar um Wrapped com estrelas, linguagens mais usadas,
        repositório destaque e ritmo de atividade.
      </p>

      <GenerateForm />
    </section>

    <!-- Dois blocos assíncronos independentes -->
    <section class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="font-display text-2xl font-bold text-white">Destaques da comunidade</h2>
          <p class="text-sm text-zinc-400">Carregamento independente de mais vistos e mais reagidos</p>
        </div>
        <NuxtLink
          to="/ranking"
          class="text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition"
        >
          Ver ranking completo →
        </NuxtLink>
      </div>

      <div class="grid gap-6 md:grid-cols-2">
        <HomeTopViewed :limit="5" />
        <HomeTopReacted :limit="5" />
      </div>
    </section>
  </div>
</template>
