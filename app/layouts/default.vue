<template>
  <div class="min-h-screen bg-zinc-950 text-zinc-50 flex flex-col">
    <header class="sticky top-0 z-30 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md">
      <div class="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <NuxtLink
          to="/"
          class="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-white hover:opacity-90 transition"
        >
          <span
            class="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 via-cyan-400 to-fuchsia-500 text-zinc-950 text-sm font-extrabold"
          >
            GW
          </span>
          <span>GitHub Wrapped</span>
          <span class="rounded-full bg-zinc-800 px-2 py-0.5 text-xs font-medium text-emerald-400">
            2026
          </span>
        </NuxtLink>

        <nav class="flex items-center gap-2 sm:gap-4 text-sm font-medium">
          <NuxtLink
            to="/"
            class="rounded-lg px-3 py-1.5 text-zinc-300 hover:bg-zinc-900 hover:text-white transition"
            active-class="bg-zinc-900 text-white"
          >
            Início
          </NuxtLink>
          <NuxtLink
            to="/ranking"
            class="rounded-lg px-3 py-1.5 text-zinc-300 hover:bg-zinc-900 hover:text-white transition"
            active-class="bg-zinc-900 text-white"
          >
            Ranking
          </NuxtLink>
        </nav>
      </div>
    </header>

    <main class="flex-1">
      <slot />
    </main>

    <footer class="border-t border-zinc-900 py-6 text-center text-xs text-zinc-500">
      <div class="mx-auto max-w-5xl px-4">
        GitHub Wrapped 2026 · Desenvolvido com Nuxt 4, Tailwind CSS e Supabase
      </div>
    </footer>
  </div>
</template>
