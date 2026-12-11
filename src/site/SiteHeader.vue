<script setup lang="ts">
import { ChevronDown, Menu, MoonStar, Sun, X } from '@lucide/vue'
import { guides, catalog } from '../docs/content'
import { LOGO_MARK, LOGO_NAME } from './mark'
import { REPO_URL } from './i18n'
import { turnTheme, warmTheme } from './theme'
import { useSite } from './useSite'
import { version } from '../../package.json'

const { ui, locale, path, doc, link } = useSite()
const panel = ref<HTMLDetailsElement>()
const mobile = ref<HTMLDialogElement>()
function closePanel() {
  if (panel.value) panel.value.open = false
}
function toggle(event: MouseEvent) {
  turnTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', event.currentTarget as HTMLElement)
}
function outside(event: Event) {
  if (!panel.value?.contains(event.target as Node)) closePanel()
}
watch(path, () => { closePanel(); mobile.value?.close() })
onMounted(() => {
  document.addEventListener('pointerdown', outside)
  document.addEventListener('focusin', outside)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', outside)
  document.removeEventListener('focusin', outside)
})
</script>

<template>
  <div v-if="path === '/'" class="relative z-[41] border-b border-rail">
    <div class="frame">
      <a href="https://ihh.org.tr/en/donate/palestine-gaza" target="_blank" rel="noreferrer" data-sweep-above
        :aria-label="ui.band.label" class="band relative flex h-(--band) items-center overflow-hidden text-caption font-medium whitespace-nowrap [--edge:3rem] sm:[--edge:5rem]">
        <span aria-hidden="true" class="band-window flex w-full overflow-hidden">
          <span class="band-track flex w-max min-w-[200%] shrink-0">
            <span v-for="i in 24" :key="i" class="flex flex-1 items-center justify-around">
              <span class="px-4">{{ ui.band.text }}</span>
              <i class="size-1 shrink-0 rounded-full bg-faint" />
            </span>
          </span>
        </span>
        <span aria-hidden="true" class="band-still w-full items-center justify-center">{{ ui.band.text }}</span>
      </a>
    </div>
  </div>
  <header class="sticky top-0 z-40 border-b border-rail bg-background/90 backdrop-blur-xl">
    <div class="frame flex h-16 items-center gap-6 px-4 sm:px-6">
      <div class="relative">
        <NuxtLink :to="link('/')" aria-label="Liquid Glass UI" class="flex">
          <svg viewBox="0 -3 505 350" fill="currentColor" aria-hidden="true" class="h-10">
            <path v-for="d in LOGO_NAME" :key="d" :d="d" />
            <path v-for="d in LOGO_MARK" :key="d" :d="d" fill-rule="evenodd" />
          </svg>
        </NuxtLink>
        <NuxtLink :to="link('/changelog')" class="link absolute bottom-0 left-[1.875rem] text-[10px] leading-none whitespace-nowrap">Vue 3 · v{{ version }}</NuxtLink>
      </div>
      <nav :aria-label="ui.nav.primary" class="absolute left-1/2 hidden -translate-x-1/2 items-center rounded-full border border-border bg-background p-1 md:flex">
        <details ref="panel" @keydown.esc="closePanel">
          <summary class="chrome-button list-none px-3 [&::-webkit-details-marker]:hidden">{{ ui.nav.docs }} <ChevronDown :size="14" /></summary>
          <div class="absolute top-[calc(100%+8px)] left-1/2 w-[520px] -translate-x-1/2 rounded-2xl border border-border bg-surface p-2 shadow-xl shadow-black/5">
            <NuxtLink v-for="g in guides" :key="g.slug" :to="doc(g.slug)" class="block rounded-lg px-3 py-2 text-body-sm hover:bg-muted" @click="closePanel">
              {{ g.title[locale] }}
              <span class="block text-ui text-muted-foreground">{{ g.description[locale] }}</span>
            </NuxtLink>
            <div class="flex gap-5 border-t border-border px-3 pt-3 pb-1 text-ui">
              <NuxtLink :to="link('/changelog')" class="link" @click="closePanel">{{ ui.changelog.title }}</NuxtLink>
              <NuxtLink :to="link('/sponsors')" class="link" @click="closePanel">{{ ui.nav.sponsors }}</NuxtLink>
            </div>
          </div>
        </details>
        <NuxtLink :to="link('/docs')" class="chrome-button px-3">{{ ui.nav.components }}</NuxtLink>
        <NuxtLink :to="link('/docs/ai')" class="chrome-button px-3">{{ ui.nav.ai }}</NuxtLink>
      </nav>
      <div class="ml-auto flex gap-2">
        <a class="chrome-button" :href="REPO_URL" :aria-label="ui.nav.github" :title="ui.nav.github" target="_blank" rel="noreferrer">
          <svg viewBox="0 0 16 16" fill="currentColor" width="18" height="18" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
          </svg>
        </a>
        <button class="chrome-button" :aria-label="ui.theme.label" @pointerenter="warmTheme" @focus="warmTheme" @click="toggle">
          <Sun class="dark:hidden" :size="18" /><MoonStar class="hidden dark:block" :size="18" />
        </button>
        <button class="chrome-button md:hidden" :aria-label="ui.nav.menu" @click="mobile?.showModal()"><Menu :size="18" /></button>
      </div>
    </div>
    <dialog ref="mobile" :aria-label="ui.nav.menu" class="m-0 h-dvh max-h-none w-screen max-w-none overscroll-contain bg-background px-6 pt-4 pb-12 text-foreground">
      <div class="flex items-center justify-between">
        <strong>Liquid Glass UI</strong>
        <button :aria-label="ui.nav.close" class="chrome-button" @click="mobile?.close()"><X :size="20" /></button>
      </div>
      <nav class="mt-6 grid gap-1" @click="mobile?.close()">
        <p class="mb-2 text-caption text-muted-foreground">{{ ui.nav.docs }}</p>
        <NuxtLink v-for="g in guides" :key="g.slug" :to="doc(g.slug)" class="py-2">{{ g.title[locale] }}</NuxtLink>
        <NuxtLink :to="link('/changelog')" class="py-2">{{ ui.changelog.title }}</NuxtLink>
        <NuxtLink :to="link('/sponsors')" class="py-2">{{ ui.nav.sponsors }}</NuxtLink>
        <p class="mt-5 mb-2 text-caption text-muted-foreground">{{ ui.nav.components }}</p>
        <NuxtLink v-for="g in catalog" :key="g.slug" :to="doc(g.slug)" class="py-2">{{ g.title[locale] }}</NuxtLink>
      </nav>
    </dialog>
  </header>
</template>
