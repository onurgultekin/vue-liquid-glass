<script setup lang="ts">
import { ref } from 'vue'
import { SlidersHorizontal } from '@lucide/vue'
import {
  GlassMenu, GlassMenuContent, GlassMenuItem, GlassMenuTrigger, GlassMenuCheckboxItem,
  GlassMenuRadioGroup, GlassMenuRadioItem, GlassMenuGroup, GlassMenuLabel, GlassMenuSeparator, GlassMenuShortcut,
} from 'nuxt-vue-liquid-glass'

const sidebar = ref(true)
const preview = ref(false)
const sort = ref('name')

// The grid makes the refraction visible against a plain background.
const rows = 11
function fade(i: number) {
  const x = (i % 13 - 6) / 6.5
  const y = (Math.floor(i / 13) - (rows - 1) / 2) / (rows / 2)
  return Math.min(1, Math.max(0, (1 - Math.hypot(x, y)) / 0.45))
}
</script>

<template>
  <div class="relative isolate flex h-[32rem] w-full max-w-xl items-center justify-center">
    <div aria-hidden="true" class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
      <span v-for="i in 13 * rows" :key="i" class="relative size-10" :style="{ opacity: fade(i - 1) }">
        <span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
        <span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
      </span>
    </div>
    <GlassMenu>
      <GlassMenuTrigger><SlidersHorizontal /> View</GlassMenuTrigger>
      <GlassMenuContent align="center" class="min-w-56">
        <GlassMenuGroup>
          <GlassMenuLabel>Show</GlassMenuLabel>
          <GlassMenuCheckboxItem v-model:checked="sidebar" value="sidebar">Sidebar</GlassMenuCheckboxItem>
          <GlassMenuCheckboxItem v-model:checked="preview" value="preview">Preview</GlassMenuCheckboxItem>
        </GlassMenuGroup>
        <GlassMenuSeparator />
        <GlassMenuGroup>
          <GlassMenuLabel>Sort by</GlassMenuLabel>
          <GlassMenuRadioGroup v-model="sort">
            <GlassMenuRadioItem value="name">Name</GlassMenuRadioItem>
            <GlassMenuRadioItem value="date">Date modified</GlassMenuRadioItem>
            <GlassMenuRadioItem value="size">Size</GlassMenuRadioItem>
          </GlassMenuRadioGroup>
        </GlassMenuGroup>
        <GlassMenuSeparator />
        <GlassMenuItem shortcut="Mod+R">Refresh <GlassMenuShortcut /></GlassMenuItem>
      </GlassMenuContent>
    </GlassMenu>
  </div>
</template>
