<script setup lang="ts">
import { ArrowLeft, ArrowRight, FileText } from '@lucide/vue'
import { catalog, pages, type ComponentPage, type Page } from '../docs/content'
import { sections, install, isPreview, previewInstall } from '../docs/guides'
import { useSite } from './useSite'
import Preview from './Preview.vue'
import CopyButton from './CopyButton.vue'
import Download from './Download.vue'
import CodeBlock from './CodeBlock.vue'
import InlineText from './InlineText.vue'

import DocsSidebar from './DocsSidebar.vue'
import TableOfContents from './TableOfContents.vue'

const { archive } = useRuntimeConfig().public
const props = defineProps<{ page: Page }>()
const { ui, locale, doc, resource } = useSite()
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
  <main id="main" class="frame grid min-h-[calc(100dvh-4rem)] grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-[248px_minmax(0,1fr)] lg:pl-0 xl:grid-cols-[256px_minmax(0,1fr)_200px] xl:gap-12">
    <DocsSidebar :slug="page.slug" />
    <article class="mx-auto w-full max-w-[760px] min-w-0 py-10 text-body md:py-14">
      <header class="mb-8 flex flex-col gap-3">
        <div class="flex items-center justify-between gap-4">
          <span class="font-mono text-caption text-faint">{{ entry?.name ?? (tr ? 'Başlarken' : 'Get started') }}</span>
          <div class="flex items-center gap-1.5">
            <NuxtLink v-if="prev" :to="doc(prev.slug)" class="meta-link" :aria-label="ui.docs.prev"><ArrowLeft :size="13" /></NuxtLink>
            <NuxtLink v-if="next" :to="doc(next.slug)" class="meta-link" :aria-label="ui.docs.next"><ArrowRight :size="13" /></NuxtLink>
          </div>
        </div>
        <h1 class="font-display text-[40px] leading-[1.05] tracking-[-0.01em]">{{ page.title[locale] }}</h1>
        <p class="max-w-[60ch] text-lead text-muted-foreground"><InlineText :text="page.description[locale]" /></p>
        <div class="flex flex-wrap gap-2 pt-1">
          <CopyButton :url="md" class="meta-link" />
          <a class="meta-link px-2.5" :href="md"><FileText :size="13" /> Markdown</a>
        </div>
      </header>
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
          <p class="text-muted-foreground">
            {{ isPreview ? previewInstall[locale] : '' }}
            {{ tr ? 'Kurulumdan sonra nuxt-vue-liquid-glass/style.css dosyasını bir kez içe aktar.' : 'After installation, import nuxt-vue-liquid-glass/style.css once.' }}
          </p>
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
        <p v-if="page.slug === 'introduction'" class="mb-5 text-muted-foreground">{{ tr
          ? 'Örnekler canlıdır. Bileşenleri burada deneyebilir, ayrıntıları ve Vue kodunu görmek için aşağıdaki bağlantılardan birini açabilirsin.'
          : 'Try the controls directly in this gallery. Open a component to see its Vue code, installation steps and API.' }}</p>
        <div v-if="page.slug === 'introduction'" id="components" class="grid grid-flow-dense gap-3 sm:grid-cols-2">
          <section v-for="item in catalog" :key="item.slug" class="group relative flex min-w-0 flex-col overflow-hidden rounded-[28px] bg-stage"
            :class="{ 'sm:col-span-2': item.slug === 'button' || item.slug === 'carousel' }">
            <Preview :id="item.hero" tile />
            <NuxtLink :to="doc(item.slug)" :aria-label="item.title[locale]" class="group/link relative flex items-end justify-between gap-6 px-7 pt-4 pb-6">
              <span class="flex min-w-0 flex-col gap-1">
                <span class="text-[19px] leading-tight font-semibold tracking-[-0.02em]">{{ item.title[locale] }}</span>
                <span class="max-w-[40ch] text-body-sm leading-snug text-muted-foreground">{{ item.signature[locale] }}</span>
              </span>
              <span class="flex size-9 shrink-0 items-center justify-center rounded-full bg-foreground/[0.06] transition-[background-color,translate] duration-150 group-hover/link:bg-foreground/[0.11] motion-safe:group-hover/link:translate-x-0.5">
                <ArrowRight :size="16" />
              </span>
            </NuxtLink>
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
    <TableOfContents :items="toc" />
  </main>
</template>
