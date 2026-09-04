export default defineNuxtConfig({

  modules: ['@nuxt/eslint'],

  devtools: { enabled: true },

  app: {
    head: {
      title: 'theatre — creative coding scenes',
      htmlAttrs: { 'lang': 'en', 'data-theme': 'light' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content: 'A creative coding scene store. Prompt a scene, browse templates, ship motion.',
        },
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap',
        },
      ],
    },
  },

  css: ['~/assets/css/main.css'],

  future: { compatibilityVersion: 4 },
  compatibilityDate: '2025-08-01',

  nitro: {
    // keep the server bundle lean for the <30 MB target
    compressPublicAssets: true,
  },

  typescript: { strict: true },

  eslint: { config: { stylistic: true } },
})
