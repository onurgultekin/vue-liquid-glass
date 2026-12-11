<script setup lang="ts">
import { catalog, guides } from '../docs/content'
import { localizedPath, LOCALES, REPO_URL, UPSTREAM_REPO_URL, type Locale } from './i18n'
import { LOGO_MARK, LOGO_LETTERS } from './mark'
import { useSite } from './useSite'
const { ui, path, doc, link, resource, locale } = useSite()
const route = useRoute()
const mounted = ref(false)
onMounted(() => { mounted.value = true })
const switchLanguage = (lang: Locale) => ({
  path: localizedPath(path.value, lang),
  query: route.query,
  hash: mounted.value ? route.hash : '',
})
</script>

<template>
  <footer class="border-t border-rail">
    <div class="frame divided grid grid-cols-2 gap-8 px-5 pt-14 pb-10 text-ui sm:px-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
      <div class="col-span-2 lg:col-span-1">
        <a href="https://onemorethink.dev/" aria-label="OneMoreThink">
          <svg viewBox="0 0 483 347" fill="currentColor" class="h-14" aria-hidden="true">
            <path v-for="d in LOGO_LETTERS" :key="d" :d="d" />
            <path v-for="d in LOGO_MARK" :key="d" :d="d" fill-rule="evenodd" />
          </svg>
        </a>
        <p class="mt-4 text-muted-foreground">{{ ui.hero.subtitle }}</p>
      </div>
      <nav v-for="(list, i) in [guides, catalog]" :key="i" class="flex flex-col gap-2">
        <p class="pb-2 text-caption font-medium">{{ i === 0 ? ui.nav.docs : ui.nav.components }}</p>
        <NuxtLink v-for="g in list" :key="g.slug" :to="doc(g.slug)" class="link">{{ g.title[locale] }}</NuxtLink>
      </nav>
      <nav class="flex flex-col gap-2">
        <p class="pb-2 text-caption font-medium">{{ ui.docs.resources }}</p>
        <NuxtLink :to="link('/changelog')" class="link">{{ ui.changelog.title }}</NuxtLink>
        <a :href="resource('/llms.txt')" class="link">llms.txt</a>
        <a :href="REPO_URL" class="link">{{ ui.nav.github }}</a>
        <a :href="UPSTREAM_REPO_URL" class="link">{{ ui.nav.upstream }}</a>
      </nav>
    </div>
    <div class="border-t border-rail">
      <div class="frame divided flex flex-wrap items-center gap-5 px-5 py-5 text-caption text-faint sm:px-10">
        <a class="link mr-auto" :href="UPSTREAM_REPO_URL">MIT · Liquid Glass UI © Bilal Abdullah Gürşen</a>
        <p class="font-mono">{{ ui.stack }}</p>
        <nav :aria-label="ui.lang.label" class="flex rounded-full border border-border p-0.5">
          <NuxtLink v-for="l in LOCALES" :key="l" :to="switchLanguage(l)" :hreflang="l" :lang="l"
            class="press rounded-full px-2.5 py-1" active-class="bg-muted text-foreground">{{ ui.lang[l] }}</NuxtLink>
        </nav>
      </div>
    </div>
  </footer>
</template>
