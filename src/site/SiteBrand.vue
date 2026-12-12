<script setup lang="ts">
import { version } from '../../package.json'
import { iconURL } from './i18n'
import { useSite } from './useSite'

defineProps<{ footer?: boolean }>()
const { link } = useSite()
const { baseURL } = useRuntimeConfig().app
</script>

<template>
  <div class="relative flex w-fit shrink-0 flex-col whitespace-nowrap">
    <NuxtLink :to="link('/')" class="flex items-center gap-2 rounded font-display leading-none tracking-tight [word-spacing:0.1em] text-[#0c1933] dark:text-[#effaff]"
      :class="footer ? 'text-2xl' : 'text-lg'">
      <img :src="iconURL(baseURL)" alt="" width="40" height="40" :class="footer ? 'size-11' : 'size-9'" />
      <span :class="{ 'mb-4': !footer }">Liquid Glass</span>
    </NuxtLink>
    <NuxtLink v-if="!footer" :to="link('/changelog')" class="link absolute bottom-0 left-11 rounded-sm text-micro leading-4">
      <span :class="{ 'hidden min-[380px]:inline': version.includes('-') }">Vue 3 · </span>v{{ version }}
    </NuxtLink>
  </div>
</template>
