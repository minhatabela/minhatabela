// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  future: {
    compatibilityVersion: 4
  },
  nitro: {
    preset: 'cloudflare-pages',
    cloudflare: {
      nodeCompat: true,
      deployConfig: false
    },
    esbuild: {
      options: {
        target: 'esnext'
      }
    }
  },
  compatibilityDate: '2024-11-01',
  devtools: {
    enabled: true,

    timeline: {
      enabled: true
    }
  },
  css: ['~/assets/css/main.css'],
  modules: [
    '@nuxt/ui',
    '@vueuse/nuxt',
    '@nuxt/fonts',
    'nuxt-gtag',
    '@nuxtjs/supabase',
    '@nuxt/icon',
    '@nuxtjs/seo',
    '@nuxt/test-utils/module',
    '@nuxt/eslint',
    '@pinia/nuxt'
  ],
  site: {
    url: 'https://minhatabela.com',
    name: 'minhatabela',
    description:
      'Simule o Brasileirão rodada a rodada, veja como fica a tabela de classificação e acompanhe o resumo da temporada.',
    defaultLocale: 'pt-BR'
  },
  ogImage: {
    zeroRuntime: true
  },
  fonts: {
    families: [
      { name: 'Inter', weights: [400, 700], global: true },
      { name: 'Anton', weights: [400], global: true }
    ]
  },
  aiReady: false,
  skewProtection: false,
  schemaOrg: {
    identity: {
      type: 'Organization',
      name: 'minhatabela',
      url: 'https://minhatabela.com',
      logo: '/favicon.svg'
    }
  },
  sitemap: {
    exclude: ['/generate', '/Generate', '/matches', '/Matches']
  },
  supabase: {
    redirect: false
  },
  runtimeConfig: {
    public: {
      adsenseId: process.env.GOOGLE_ADSENSE_ID,
      posthogPublicKey: process.env.POSTHOG_PKEY,
      posthogHost: process.env.POSTHOG_HOST
    }
  },
  pages: true,
  ssr: true,
  routeRules: {
    '/': { ssr: true },
    '/simular': {
      ssr: false,
      seoMeta: {
        title: 'Simulador do Brasileirão 2026',
        description:
          'Preencha os placares do Brasileirão 2026 rodada a rodada e veja a tabela de classificação mudar na hora.'
      }
    },
    '/generate': { ssr: false, robots: false },
    '/Generate': { ssr: false, robots: false },
    '/matches': { ssr: false, robots: false },
    '/Matches': { ssr: false, robots: false },
    '/api/**': { robots: false }
  },
  app: {
    head: {
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }]
    }
  }
})
