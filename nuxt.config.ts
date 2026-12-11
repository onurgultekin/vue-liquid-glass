import { fileURLToPath } from 'node:url'
import { existsSync } from 'node:fs'
import { name, version } from './package.json'
import tailwindcss from '@tailwindcss/vite'
import { pages } from './src/docs/content'
import { headScript } from './src/site/head-script'
import { docsPath, iconURL, LOCALES, localizedPath, siteBase, siteURL } from './src/site/i18n'

const baseURL = siteBase(process.env.NUXT_APP_BASE_URL)
const archive = name + "-" + version + ".tgz"
const paths = ['/', '/changelog', ...pages.map(p => docsPath(p.slug))]

export default defineNuxtConfig({
  srcDir: 'src/',
  compatibilityDate: '2025-07-15',
  components: false,
  typescript: { strict: true, tsConfig: { compilerOptions: { noUncheckedIndexedAccess: false } } },
  alias: { "nuxt-vue-liquid-glass": fileURLToPath(new URL("./src/components/liquid-glass/index.ts", import.meta.url)) },
  runtimeConfig: { public: { archive: existsSync("public/" + archive) ? siteURL(baseURL, archive) : "" } },
  devtools: { enabled: false },
  css: ['@fontsource-variable/geist', '@fontsource-variable/geist-mono', '@fontsource/cal-sans', '~/styles.css'],
  app: {
    baseURL,
    head: {
      script: [{ innerHTML: headScript() }],
      link: [
        { rel: 'icon', type: 'image/x-icon', sizes: '16x16 32x32 48x48', href: iconURL(baseURL, '/favicon.ico') },
        { rel: 'icon', type: 'image/svg+xml', sizes: 'any', href: iconURL(baseURL) },
        { rel: 'apple-touch-icon', sizes: '180x180', href: iconURL(baseURL, '/apple-touch-icon.png') },
      ],
      meta: [{ name: 'theme-color', content: '#fbfbfc' }],
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
  nitro: {
    prerender: {
      routes: LOCALES.flatMap(locale => paths.map(path => localizedPath(path, locale))),
      // Every route is listed above. Crawling prefixed links would also render static registry files as pages.
      crawlLinks: false,
      failOnError: true,
    },
  },
})
