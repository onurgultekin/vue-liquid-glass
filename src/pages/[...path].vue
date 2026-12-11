<script setup lang="ts">
import { docsPath } from '../site/i18n'
import { useSite } from '../site/useSite'
import { pages } from '../docs/content'
import { version } from '../../package.json'
import Landing from '../site/Landing.vue'
import DocPage from '../site/DocPage.vue'

const { ui, locale, path, link, resource } = useSite()
const page = pages.find(p => docsPath(p.slug) === path.value)
const home = path.value === '/'
const changelog = path.value === '/changelog'
const sponsors = path.value === '/sponsors'
const missing = !page && !home && !changelog && !sponsors
const tr = locale.value === 'tr'
if (missing && import.meta.server) setResponseStatus(404)
const title = page?.title[locale.value] ?? (home ? ui.value.hero.title :
  sponsors ? ui.value.sponsors.title : changelog ? ui.value.changelog.title : ui.value.notFound.title)
const description = page?.description[locale.value] ?? (sponsors ? ui.value.sponsors.description : ui.value.hero.search)
useSeoMeta({ title, description, ogTitle: title + ' · Liquid Glass UI', ogDescription: description })
</script>

<template>
  <Landing v-if="home" />
  <DocPage v-else-if="page" :page="page" />
  <main v-else id="main" class="frame min-h-[75svh] px-6 py-20">
    <div class="mx-auto max-w-2xl space-y-6 text-body text-muted-foreground">
      <h1 class="page-title text-foreground">{{ title }}</h1>
      <template v-if="sponsors">
        <p>{{ ui.sponsors.description }}</p>
        <a href="https://github.com/sponsors/bilalgursen" class="chrome-button bg-foreground px-5 py-3 text-background hover:bg-foreground/80">{{ ui.sponsors.cta }} ↗</a>
        <h2 class="pt-8 text-title font-semibold text-foreground">{{ tr ? 'Orijinal projenin sponsorları' : 'Upstream sponsors' }}</h2>
        <a href="https://thriveondev.com" class="mr-6 underline">ThriveOnDev ↗</a>
        <a href="https://github.com/f" class="underline">@f ↗</a>
      </template>
      <template v-else-if="changelog">
        <p class="font-mono">v{{ version }} · {{ ui.changelog.latest }}</p>
        <h2 class="text-title font-semibold text-foreground">Vue 3 · Nuxt</h2>
        <p>{{ tr ? 'Vue bileşenleri, sunucuda oluşturulan iki dilli dokümantasyon ve indirilebilir yerel paket.' : 'Vue components, bilingual server-rendered documentation and a downloadable local package.' }}</p>
        <div class="flex gap-4">
          <a :href="resource('/changelog.md')" class="underline">Markdown</a>
          <a href="https://liquidglass.onemorethink.dev/changelog" class="underline">{{ tr ? 'Orijinal sürüm notları' : 'Upstream changelog' }} ↗</a>
        </div>
      </template>
      <template v-else>
        <p>{{ ui.notFound.body }}</p>
        <NuxtLink class="underline" :to="link('/')">{{ ui.notFound.home }}</NuxtLink>
      </template>
    </div>
  </main>
</template>
