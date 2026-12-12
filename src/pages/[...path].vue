<script setup lang="ts">
import { docsPath } from '../site/i18n'
import { useSite } from '../site/useSite'
import { pages } from '../docs/content'
import { releases } from '../docs/changelog'
import { isPreview } from '../docs/guides'
import Landing from '../site/Landing.vue'
import DocPage from '../site/DocPage.vue'

const { ui, locale, path, link, resource } = useSite()
const page = pages.find(p => docsPath(p.slug) === path.value)
const home = path.value === '/'
const changelog = path.value === '/changelog'
const missing = !page && !home && !changelog
const tr = locale.value === 'tr'
if (missing && import.meta.server) setResponseStatus(404)
const title = page?.title[locale.value] ?? (home ? ui.value.hero.title :
  changelog ? ui.value.changelog.title : ui.value.notFound.title)
const description = page?.description[locale.value] ?? (changelog ? ui.value.changelog.description : ui.value.hero.search)
useSeoMeta({ title, description, ogTitle: title + ' · Liquid Glass UI', ogDescription: description })
</script>

<template>
  <Landing v-if="home" />
  <DocPage v-else-if="page" :page="page" />
  <main v-else id="main" class="frame min-h-[75svh] px-6 py-20">
    <div class="mx-auto max-w-2xl space-y-6 text-body text-muted-foreground">
      <h1 class="page-title text-foreground">{{ title }}</h1>
      <template v-if="changelog">
        <section v-for="(release, i) in releases" :key="release.version" class="space-y-3 border-t border-border py-6">
          <h2 class="flex flex-wrap items-center gap-3 text-title font-semibold text-foreground">
            v{{ release.version }} <span v-if="i === 0" class="rounded-full bg-muted px-2 py-0.5 text-caption font-medium">{{ isPreview ? ui.code.preview : ui.changelog.latest }}</span>
          </h2>
          <ul class="list-disc space-y-2 pl-5">
            <li v-for="change of release.changes" :key="change.en">{{ change[locale] }}</li>
          </ul>
        </section>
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
