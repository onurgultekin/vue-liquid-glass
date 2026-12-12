<script setup lang="ts">
import { ChevronRight } from '@lucide/vue'
import { catalog, guides } from '../docs/content'
import { useSite } from './useSite'
import { version } from '../../package.json'

defineProps<{ slug: string }>()
const { ui, locale, doc, link, resource } = useSite()
const list = ref<HTMLElement>()
const scroll = useState('sidebar-scroll', () => 0)
onMounted(() => {
  const nav = list.value
  if (!nav?.clientHeight) return
  nav.scrollTop = scroll.value
  const item = nav.querySelector<HTMLElement>('[aria-current=page]')
  if (item && (item.offsetTop < nav.scrollTop || item.offsetTop + item.offsetHeight > nav.scrollTop + nav.clientHeight))
    nav.scrollTop = item.offsetTop - nav.clientHeight / 2
})
onBeforeUnmount(() => {
  if (list.value?.clientHeight) scroll.value = list.value.scrollTop
})
</script>

<template>
  <aside class="sticky top-16 hidden h-[calc(100dvh-4rem)] w-[248px] flex-col self-start px-4 py-8 lg:flex">
    <nav ref="list" :aria-label="ui.nav.docs" class="relative flex min-h-0 flex-1 flex-col gap-7 overflow-y-auto overscroll-contain text-ui [scrollbar-width:thin]">
      <div v-for="(group, i) in [guides, catalog]" :key="i" class="flex flex-col gap-0.5">
        <p class="pb-2 pl-3 text-caption font-medium text-muted-foreground">{{ i ? ui.nav.components : locale === 'tr' ? 'Başlarken' : 'Get started' }}</p>
        <NuxtLink v-for="item in group" :key="item.slug" :to="doc(item.slug)" class="sidebar-link" :class="{ selected: slug === item.slug }">
          <span class="truncate">{{ item.title[locale] }}</span>
          <small v-if="item.slug === 'carousel'" class="ml-auto text-faint">{{ ui.code.preview }}</small>
        </NuxtLink>
      </div>
      <div class="flex flex-col gap-0.5">
        <p class="pb-2 pl-3 text-caption font-medium text-muted-foreground">{{ ui.docs.resources }}</p>
        <NuxtLink :to="link('/changelog')" class="sidebar-link">{{ ui.changelog.title }}</NuxtLink>
        <a :href="resource('/llms.txt')" class="sidebar-link font-mono text-caption">llms.txt</a>
      </div>
    </nav>
    <NuxtLink :to="link('/changelog')" class="mt-4 flex min-h-9 shrink-0 items-center gap-2 rounded-xl border border-border bg-surface px-3 py-1.5 text-ui font-medium transition-colors hover:bg-muted">
      <span class="size-1.5 rounded-full bg-kind-new" />
      <span class="flex min-w-0 grow flex-wrap items-center justify-between gap-x-2 whitespace-nowrap">
        {{ ui.nav.whatsNew }}
        <span class="font-mono text-micro text-muted-foreground">v{{ version }}</span>
      </span>
      <ChevronRight :size="12" />
    </NuxtLink>
  </aside>
</template>

<style scoped>
@reference "../styles.css";
.sidebar-link {
  @apply flex h-8 items-center gap-2 rounded-lg pr-2 pl-3 text-muted-foreground transition-colors duration-150 hover:bg-muted/60 hover:text-foreground focus-visible:outline-offset-[-2px] motion-reduce:transition-none;
}
.sidebar-link.selected { @apply bg-muted font-medium text-foreground }
</style>
