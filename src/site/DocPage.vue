<script setup lang="ts">
import { ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight } from '@lucide/vue'
import { catalog, guides, pages, type ComponentPage, type Page } from '../docs/content'
import { sections, install } from '../docs/guides'
import { useSite } from './useSite'
import Preview from './Preview.vue'
import CopyButton from './CopyButton.vue'
import Download from './Download.vue'
import CodeBlock from './CodeBlock.vue'
import InlineText from './InlineText.vue'

const { archive } = useRuntimeConfig().public
const props = defineProps<{ page: Page }>()
const { ui, locale, doc, link, resource } = useSite()
const entry = computed(() => catalog.find(item => item.slug === props.page.slug))
const md = computed(() => resource('/docs/' + props.page.slug + '.md'))
const index = computed(() => pages.indexOf(props.page))
const prev = computed(() => pages[index.value - 1])
const next = computed(() => pages[index.value + 1])
const tr = computed(() => locale.value === 'tr')
const toc = computed(() => {
  const links: [string, string][] = []
  if (entry.value) {
    links.push(['preview', ui.value.code.preview], ['installation', ui.value.docs.install])
    if (entry.value.examples.length) links.push(['examples', tr.value ? 'Örnekler' : 'Examples'])
    links.push(['api', 'API'])
    if (entry.value.a11y) links.push(['accessibility', tr.value ? 'Erişilebilirlik' : 'Accessibility'])
  } else {
    if (props.page.slug === 'introduction') links.push(['components', ui.value.nav.components])
    sections[props.page.slug]?.forEach((s, i) => links.push(['guide-' + i, s.title[locale.value]]))
  }
  return links
})
const tempo = (p: ComponentPage) => p.props.some(row => row.name === 'tempo')
</script>

<template>
  <main id="main" class="frame grid min-h-[80vh] grid-cols-1 gap-8 px-4 sm:px-8 lg:grid-cols-[180px_minmax(0,1fr)] xl:grid-cols-[200px_minmax(0,1fr)_176px] xl:gap-12">
    <aside class="sticky top-16 hidden max-h-[calc(100svh-4rem)] self-start overflow-y-auto py-10 lg:block">
      <nav v-for="(list, i) in [guides, catalog]" :key="i" class="mb-8 flex flex-col gap-0.5">
        <p class="mb-2 px-3 text-caption font-medium">{{ i ? ui.nav.components : tr ? 'Başlarken' : 'Get started' }}</p>
        <NuxtLink v-for="item in list" :key="item.slug" :to="doc(item.slug)"
          class="rounded-lg px-3 py-1.5 text-ui hover:bg-muted" :class="page.slug === item.slug ? 'bg-muted font-medium' : 'link'">
          {{ item.title[locale] }}
          <small v-if="item.slug === 'carousel'" class="ml-1 text-faint">{{ ui.code.preview }}</small>
        </NuxtLink>
      </nav>
      <NuxtLink :to="link('/changelog')" class="link block px-3 py-1.5 text-ui">{{ ui.changelog.title }}</NuxtLink>
      <NuxtLink :to="link('/sponsors')" class="link block px-3 py-1.5 text-ui">{{ ui.nav.sponsors }}</NuxtLink>
    </aside>
    <article class="min-w-0 pt-10 pb-20 text-body">
      <div class="mb-4 flex flex-wrap items-center justify-between gap-2 text-caption">
        <span class="font-mono text-muted-foreground">{{ entry?.name ?? ui.nav.docs }}</span>
        <div class="flex items-center gap-2">
          <CopyButton :url="md" />
          <a class="link flex items-center gap-1" :href="md">Markdown <ArrowUpRight :size="13" /></a>
        </div>
      </div>
      <h1 class="page-title">{{ page.title[locale] }}</h1>
      <p class="mt-4 mb-10 text-lead text-pretty text-muted-foreground"><InlineText :text="page.description[locale]" /></p>
      <template v-if="entry">
        <section id="preview"><Preview :id="entry.hero" :tempo="tempo(entry)" /></section>
        <div class="mt-9 grid gap-6 sm:grid-cols-2">
          <section v-for="(list, i) in [entry.use, entry.avoid]" :key="i">
            <h2 class="text-body-sm font-medium">{{ i ? ui.docs.avoid : ui.docs.use }}</h2>
            <ul class="mt-3 grid list-disc gap-2 pl-4 text-body-sm text-muted-foreground">
              <li v-for="item in list" :key="item.en"><InlineText :text="item[locale]" /></li>
            </ul>
          </section>
        </div>
        <section id="installation" class="mt-12 space-y-4">
          <h2 class="text-title font-semibold">{{ ui.docs.install }}</h2>
          <p class="text-muted-foreground">{{ tr ? 'Paketi npm ile kur ve nuxt-vue-liquid-glass/style.css dosyasını bir kez içe aktar.' : 'Install with npm and import nuxt-vue-liquid-glass/style.css once.' }}</p>
          <CodeBlock title="Terminal" :code="install" />
          <Download />
          <div class="flex flex-wrap justify-between gap-2 text-ui">
            <NuxtLink class="underline underline-offset-4" :to="doc('installation')">Vue 3 · Nuxt · {{ ui.docs.manualLink }}</NuxtLink>
            <a :href="resource('/r/' + entry.slug + '.json')" class="link">{{ ui.docs.source }} (JSON) ↗</a>
          </div>
        </section>
        <section v-if="entry.examples.length" id="examples" class="mt-14 space-y-8">
          <h2 class="text-title font-semibold">{{ tr ? 'Örnekler' : 'Examples' }}</h2>
          <section v-for="example in entry.examples" :key="example.id">
            <h3 class="mb-4 font-medium">{{ example.title?.[locale] ?? ui.code.example }}</h3>
            <Preview :id="example.id" />
          </section>
        </section>
        <section id="api" class="mt-14">
          <h2 class="mb-4 text-title font-semibold">API</h2>
          <div class="overflow-x-auto">
            <table class="w-full table-fixed text-left text-ui wrap-anywhere">
              <thead class="text-caption text-muted-foreground">
                <tr><th class="w-1/3">{{ ui.docs.prop }}</th><th>{{ ui.docs.type }}</th><th class="w-1/4">{{ ui.docs.default }}</th></tr>
              </thead>
              <tbody v-for="row in entry.props" :key="row.name" class="border-t border-border">
                <tr class="align-top font-mono"><td class="pt-4 pr-3">{{ row.name }}</td><td class="pt-4 pr-3">{{ row.type }}</td><td class="pt-4">{{ row.default ?? '—' }}</td></tr>
                <tr><td colspan="3" class="pt-2 pb-4 leading-relaxed text-muted-foreground"><InlineText :text="row.description[locale]" /></td></tr>
              </tbody>
            </table>
          </div>
        </section>
        <section v-if="entry.a11y" id="accessibility" class="mt-12">
          <h2 class="mb-4 text-title font-semibold">{{ tr ? 'Erişilebilirlik' : 'Accessibility' }}</h2>
          <p class="text-muted-foreground"><InlineText :text="entry.a11y[locale]" /></p>
        </section>
      </template>
      <template v-else>
        <div v-if="page.slug === 'introduction'" id="components" class="grid gap-x-5 gap-y-9 sm:grid-cols-2">
          <section v-for="item in catalog" :key="item.slug" class="min-w-0">
            <Preview :id="item.hero" tile />
            <NuxtLink :to="doc(item.slug)" class="mt-3 flex items-center justify-between font-medium hover:underline">
              {{ item.title[locale] }} <ArrowUpRight :size="16" />
            </NuxtLink>
            <p class="mt-1 text-body-sm text-muted-foreground">{{ item.signature[locale] }}</p>
          </section>
        </div>
        <section v-for="(s, i) in sections[page.slug]" :id="'guide-' + i" :key="i" class="mt-10 space-y-4">
          <h2 class="text-title font-semibold">{{ s.title[locale] }}</h2>
          <p class="text-muted-foreground"><InlineText :text="s.body[locale]" /></p>
          <Download v-if="s.download && archive" />
          <CodeBlock v-if="s.code" :title="s.file" :code="s.code" />
          <a v-if="s.href" :href="resource(s.href)" class="font-mono text-ui underline">{{ resource(s.href) }} ↗</a>
        </section>
      </template>
      <nav :aria-label="ui.docs.pagination" class="mt-14 flex justify-between gap-4 border-t border-border pt-6 text-body-sm font-medium">
        <NuxtLink v-if="prev" class="link flex items-center gap-2" :to="doc(prev.slug)"><ArrowLeft :size="16" /> {{ prev.title[locale] }}</NuxtLink>
        <NuxtLink v-if="next" class="link ml-auto flex items-center gap-2" :to="doc(next.slug)">{{ next.title[locale] }} <ArrowRight :size="16" /></NuxtLink>
      </nav>
    </article>
    <aside class="sticky top-16 hidden self-start py-12 text-ui xl:block">
      <h2 class="mb-4 font-medium">{{ ui.docs.onThisPage }}</h2>
      <a v-for="[hash, title] in toc" :key="hash" class="link mb-3 block" :href="'#' + hash">{{ title }}</a>
      <a class="link mt-5 flex items-center gap-2" href="#main"><ArrowUp :size="14" /> {{ ui.docs.backToTop }}</a>
      <NuxtLink :to="link('/sponsors')" class="link mt-8 block border-t border-border pt-6">{{ ui.nav.sponsors }} ↗</NuxtLink>
    </aside>
  </main>
</template>
