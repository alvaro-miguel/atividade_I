import tailwindcss from '@tailwindcss/vite'

const env = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {}

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  telemetry: false,
  devtools: { enabled: true },

  experimental: {
    componentIslands: true,
  },

  modules: ['@nuxt/fonts'],

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
  },

  fonts: {
    families: [
      { name: 'Space Grotesk', provider: 'google', weights: [400, 500, 600, 700] },
      { name: 'Plus Jakarta Sans', provider: 'google', weights: [400, 500, 600, 700, 800] },
    ],
  },

  runtimeConfig: {
    // Variáveis privadas: acessíveis APENAS no servidor (server/)
    // Também podem ser sobrescritas por NUXT_GITHUB_TOKEN, NUXT_SUPABASE_URL e NUXT_SUPABASE_SECRET_KEY
    githubToken: env.GITHUB_TOKEN || '',
    supabaseUrl: env.SUPABASE_URL || '',
    supabaseSecretKey: env.SUPABASE_SECRET_KEY || '',

    // Variáveis públicas: acessíveis também no cliente
    public: {
      appName: 'GitHub Wrapped',
      wrappedYear: 2026,
    },
  },

  app: {
    head: {
      htmlAttrs: { lang: 'pt-BR' },
      title: 'GitHub Wrapped 2026',
      meta: [
        {
          name: 'description',
          content:
            'Transforme sua atividade pública no GitHub em uma retrospectiva interativa no estilo stories.',
        },
      ],
    },
  },
})
