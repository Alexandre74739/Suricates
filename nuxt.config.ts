// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxt/fonts', '@nuxtjs/i18n', '@nuxt/image', '@vite-pwa/nuxt'],
  pwa: {
    registerType: 'autoUpdate',
    manifest: {
      id: '/',
      name: 'Le Domaine des Suricates',
      short_name: 'Suricates',
      description: 'Parc animalier en Chartreuse : billetterie, programme des animations et plan du parc.',
      lang: 'fr',
      start_url: '/',
      scope: '/',
      display: 'standalone',
      display_override: ['window-controls-overlay', 'standalone', 'minimal-ui'],
      orientation: 'any',
      background_color: '#F2EBD9',
      theme_color: '#4F6B3E',
      categories: ['entertainment', 'travel', 'education'],
      icons: [
        { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }
      ],
      shortcuts: [
        { name: 'Billetterie', url: '/billetterie', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
        { name: 'Animations', url: '/animations', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] }
      ]
    },
    generateSW: {
      // Site rendu côté serveur (comptes, billets, jauge) : aucune page HTML mise en cache,
      navigateFallback: null,
      globPatterns: ['**/*.{js,css,woff2,svg,png,ico,webp}'],
      globIgnores: ['images/**'],
      cleanupOutdatedCaches: true,
      runtimeCaching: [
        {
          urlPattern: ({ url, sameOrigin }) =>
            sameOrigin && (url.pathname.startsWith('/images/') || url.pathname.startsWith('/_ipx/')),
          handler: 'StaleWhileRevalidate',
          options: {
            cacheName: 'images',
            expiration: { maxEntries: 150, maxAgeSeconds: 60 * 60 * 24 * 30 }
          }
        }
      ]
    },
    // Pas de service worker en dev (il y mettrait la page d'accueil en cache).
    // L'installation reste testable en dev : Chrome et Edge n'exigent plus de SW (voir useInstallation).
    devOptions: {
      enabled: false,
      type: 'module'
    }
  },
  // Français sans préfixe (/parc), anglais sous /en avec des chemins traduits (/en/park).
  // Fichiers de traduction dans i18n/locales/.
  i18n: {
    strategy: 'prefix_except_default',
    defaultLocale: 'fr',
    locales: [
      { code: 'fr', language: 'fr-FR', name: 'Français', file: 'fr.json' },
      { code: 'en', language: 'en-GB', name: 'English', file: 'en.json' }
    ],
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'langue',
      redirectOn: 'root'
    },
    // Chemins anglais des pages publiques, indexés par nom de route.
    // Les pages absentes d'ici (espace employé, admin) gardent leur chemin français sous /en.
    customRoutes: 'config',
    pages: {
      'parc': { en: '/park' },
      'parc-zone': { en: '/park/[zone]' },
      'parc-zone-enclos': { en: '/park/[zone]/[enclos]' },
      'animations': { en: '/shows' },
      'animations-slug': { en: '/shows/[slug]' },
      'infos-pratiques': { en: '/visitor-info' },
      'billetterie': { en: '/tickets' },
      'billetterie-confirmation': { en: '/tickets/confirmation' },
      'connexion': { en: '/login' },
      'inscription': { en: '/sign-up' },
      'legal-mentions-legales': { en: '/legal-notice' },
      'legal-cgv': { en: '/terms' },
      'legal-confidentialite': { en: '/privacy' },
      'legal-cookies': { en: '/cookies' },
      'compte': { en: '/account' },
      'compte-billetterie': { en: '/account/tickets' },
      'compte-informations': { en: '/account/details' },
      'compte-parametres': { en: '/account/settings' }
    }
  },
  // NEON_AUTH_BASE_URL est écrite dans .env par `neon deploy` ; NUXT_NEON_AUTH_BASE_URL la remplace si besoin.
  // Le secret vient de NUXT_NEON_AUTH_COOKIE_SECRET (voir .env.example).
  runtimeConfig: {
    neonAuth: {
      baseUrl: process.env.NEON_AUTH_BASE_URL ?? '',
      cookieSecret: ''
    }
  },
  css: ['~/assets/css/main.css'],
  app: {
    // Favicon en SVG plutôt qu'en .ico pour rester net à toutes les tailles.
    // Contrairement à /favicon.ico, les navigateurs ne le cherchent pas seuls : il faut le déclarer ici.
    head: {
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        // iOS / iPadOS / macOS Safari ignorent les icônes du manifeste pour l'écran d'accueil.
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' }
      ],
      meta: [
        { name: 'theme-color', content: '#4F6B3E' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-title', content: 'Suricates' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
        { name: 'application-name', content: 'Suricates' },
        // Tuile Windows (épinglage dans le menu Démarrer).
        { name: 'msapplication-TileColor', content: '#4F6B3E' },
        { name: 'msapplication-TileImage', content: '/icons/icon-192.png' }
      ],
      // Edge et Chrome peuvent émettre « beforeinstallprompt » avant que le JS de Nuxt soit chargé :
      // ce script en tête de page le met de côté pour useInstallation.
      script: [
        {
          innerHTML:
            "window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__invitePwa=e;window.dispatchEvent(new Event('invite-pwa'))});",
          tagPosition: 'head'
        }
      ]
    }
  },
  vite: {
    plugins: [tailwindcss()]
  },
  nitro: {
    compressPublicAssets: true
  },
  routeRules: {
    '/billetterie/confirmation': { headers: { 'cache-control': 'private, no-store' } },
    '/en/tickets/confirmation': { headers: { 'cache-control': 'private, no-store' } }
  },
  image: {
    screens: { xs: 320, '3xl': 1920 },
    // Photos modifiables par le personnel, stockées dans Vercel Blob.
    // Le jeton vercel_blob_rw_<id>_<secret> contient l'identifiant du store.
    domains: [`${process.env.BLOB_READ_WRITE_TOKEN?.split('_')[3]?.toLowerCase()}.public.blob.vercel-storage.com`]
  },
  hooks: {
    // Nuxt précharge par défaut toutes les images importées, même hors écran :
    // seules la photo du Hero et le logo le sont, explicitement (useHead).
    'build:manifest': (manifest) => {
      for (const entry of Object.values(manifest)) {
        entry.assets = []
      }
    }
  },
  fonts: {
    families: [
      { name: 'Rubik Dirt', provider: 'google', weights: [400] },
      { name: 'Lexend', provider: 'google', weights: [300, 400, 500, 600, 700] }
    ]
  }
})
