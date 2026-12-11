<script setup lang="ts">
import { Menu, X } from '@lucide/vue'
import { guides, catalog } from '../docs/content'
import { useSite } from './useSite'
import HeaderRow from './HeaderRow.vue'
import SiteNavigation from './SiteNavigation.vue'
import { version } from '../../package.json'

const { ui, locale, path, doc, link } = useSite()
const scrolled = ref(false)
const open = ref(false)
const opener = ref<HTMLButtonElement>()
let desktop: MediaQueryList
const scroll = () => { scrolled.value = window.scrollY > 8 }
const resize = () => { if (desktop.matches) open.value = false }
function show(el: Element) {
  const sheet = el as HTMLDialogElement
  sheet.showModal()
  sheet.querySelector<HTMLButtonElement>('[autofocus]')?.focus()
}
function hide(el: Element) {
  ;(el as HTMLDialogElement).close()
  opener.value?.focus({ preventScroll: true })
}
watch(path, () => { open.value = false })
onMounted(() => {
  scroll()
  window.addEventListener('scroll', scroll, { passive: true })
  desktop = window.matchMedia('(min-width: 48rem)')
  desktop.addEventListener('change', resize)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', scroll)
  desktop.removeEventListener('change', resize)
})
</script>

<template>
  <header class="sticky top-0 z-40 w-full border-b border-rail">
    <div aria-hidden="true" class="absolute inset-0 -z-10 transition-colors duration-200"
      :class="scrolled || path !== '/' ? 'bg-background/80 backdrop-blur-xl backdrop-saturate-150' : 'bg-transparent'" />
    <HeaderRow>
      <SiteNavigation />
      <template #action>
        <button ref="opener" class="chrome-button md:hidden" :aria-label="ui.nav.menu" aria-haspopup="dialog" :aria-expanded="open" @click="open = true"><Menu :size="17" /></button>
      </template>
    </HeaderRow>
    <Transition name="mobile-sheet" @enter="show" @after-leave="hide">
      <dialog v-if="open" :aria-label="ui.nav.menu" class="mobile-sheet fixed inset-0 m-0 flex h-dvh max-h-none w-full max-w-none flex-col bg-background text-foreground backdrop:bg-transparent"
        @cancel.prevent="open = false" @click="($event.target as Element).closest('a') && (open = false)">
        <div class="border-b border-rail">
          <HeaderRow>
            <template #action>
              <button autofocus class="chrome-button" :aria-label="ui.nav.close" @click="open = false"><X :size="17" /></button>
            </template>
          </HeaderRow>
        </div>
        <div class="frame min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-6 pb-10">
          <nav :aria-label="ui.nav.primary" class="flex flex-col gap-7">
            <div v-for="(list, i) of [guides, catalog]" :key="i" class="flex flex-col">
              <p class="px-3 pb-2 text-caption font-medium text-muted-foreground">{{ i ? ui.nav.components : ui.nav.docs }}</p>
              <NuxtLink v-for="g in list" :key="g.slug" :to="doc(g.slug)" class="sheet-link">{{ g.title[locale] }}</NuxtLink>
              <NuxtLink v-if="!i" :to="link('/changelog')" class="sheet-link">
                {{ ui.changelog.title }} <span class="font-mono text-micro text-muted-foreground">v{{ version }}</span>
              </NuxtLink>
            </div>
          </nav>
        </div>
      </dialog>
    </Transition>
  </header>
</template>
