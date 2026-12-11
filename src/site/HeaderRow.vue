<script setup lang="ts">
import { MoonStar, Sun } from '@lucide/vue'
import { LOGO_MARK, LOGO_NAME } from './mark'
import { REPO_URL } from './i18n'
import { turnTheme, warmTheme } from './theme'
import { useSite } from './useSite'
import { version } from '../../package.json'

const { ui, link } = useSite()
function toggle(event: MouseEvent) {
  turnTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', event.currentTarget as HTMLElement)
}
</script>

<template>
  <div class="frame flex h-16 shrink-0 items-center gap-6 px-4 sm:px-6">
    <i class="rivet -bottom-1 -left-1" aria-hidden="true" />
    <i class="rivet -right-1 -bottom-1" aria-hidden="true" />
    <div class="relative flex shrink-0">
      <NuxtLink :to="link('/')" aria-label="Liquid Glass UI" class="flex">
        <svg viewBox="0 -3 505 350" fill="currentColor" aria-hidden="true" class="h-10">
          <path v-for="d in LOGO_NAME" :key="d" :d="d" />
          <path v-for="d in LOGO_MARK" :key="d" :d="d" fill-rule="evenodd" />
        </svg>
      </NuxtLink>
      <NuxtLink :to="link('/changelog')" class="link absolute bottom-0 left-[1.875rem] text-[10px] leading-none whitespace-nowrap">Vue 3 · v{{ version }}</NuxtLink>
    </div>
    <slot />
    <div class="ml-auto flex gap-2">
      <a class="chrome-button" :href="REPO_URL" :aria-label="ui.nav.github" :title="ui.nav.github" target="_blank" rel="noreferrer">
        <svg viewBox="0 0 16 16" fill="currentColor" width="18" height="18" aria-hidden="true">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
        </svg>
      </a>
      <button class="chrome-button" :aria-label="ui.theme.label" @pointerenter="warmTheme" @focus="warmTheme" @click="toggle">
        <Sun class="dark:hidden" :size="18" /><MoonStar class="hidden dark:block" :size="18" />
      </button>
      <slot name="action" />
    </div>
  </div>
</template>
