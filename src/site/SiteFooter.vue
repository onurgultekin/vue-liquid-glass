<script setup lang="ts">
import { catalog, guides } from '../docs/content'
import { localizedPath, LOCALES, REPO_URL, UPSTREAM_REPO_URL, type Locale } from './i18n'
import SiteBrand from './SiteBrand.vue'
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
        <SiteBrand footer />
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
        <p class="mr-auto">MIT · {{ ui.portBy }} <a class="font-medium whitespace-nowrap text-foreground underline-offset-2 hover:underline" href="https://github.com/onurgultekin">Onur Gültekin</a></p>
        <p class="font-mono">{{ ui.stack }}</p>
        <nav :aria-label="ui.lang.label" class="flex rounded-full border border-border p-0.5">
          <NuxtLink v-for="l in LOCALES" :key="l" :to="switchLanguage(l)" :hreflang="l" :lang="l"
            class="press rounded-full px-2.5 py-1" active-class="bg-muted text-foreground">{{ ui.lang[l] }}</NuxtLink>
        </nav>
      </div>
    </div>
  </footer>
</template>
