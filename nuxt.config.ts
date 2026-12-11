import { fileURLToPath } from 'node:url'
import { existsSync } from 'node:fs'
import { name, version } from './package.json'
import tailwindcss from '@tailwindcss/vite'
import { pages } from './src/docs/content'
import { headScript } from './src/site/head-script'
import { docsPath, LOCALES, localizedPath } from './src/site/i18n'

const archive = name + "-" + version + ".tgz"
const paths = ['/', '/changelog', '/sponsors', ...pages.map(p => docsPath(p.slug))]

export default defineNuxtConfig({
  srcDir: 'src/',
  compatibilityDate: '2025-07-15',
  components: false,
  typescript: { strict: true, tsConfig: { compilerOptions: { noUncheckedIndexedAccess: false } } },
  alias: { "nuxt-vue-liquid-glass": fileURLToPath(new URL("./src/components/liquid-glass/index.ts", import.meta.url)) },
  runtimeConfig: { public: { archive: existsSync("public/" + archive) ? "/" + archive : "" } },
  devtools: { enabled: false },
  css: ['@fontsource-variable/geist', '@fontsource-variable/geist-mono', '@fontsource/cal-sans', '~/styles.css'],
  app: {
    head: {
      script: [{ innerHTML: headScript() }],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
      meta: [{ name: 'theme-color', content: '#fbfbfc' }],
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
  nitro: {
    prerender: {
      routes: LOCALES.flatMap(locale => paths.map(path => localizedPath(path, locale))),
      failOnError: true,
    },
  },
})
