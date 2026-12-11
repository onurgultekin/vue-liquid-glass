<script setup lang="ts">
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from '@lucide/vue'
import { GlassMenu, GlassMenuContent, GlassMenuItem, GlassMenuTrigger } from 'nuxt-vue-liquid-glass'

const sides = [
  { side: 'top', label: 'Open above', icon: ArrowUp, place: 'col-start-2 row-start-1' },
  { side: 'left', label: 'Open to the left', icon: ArrowLeft, place: 'col-start-1 row-start-2' },
  { side: 'right', label: 'Open to the right', icon: ArrowRight, place: 'col-start-3 row-start-2' },
  { side: 'bottom', label: 'Open below', icon: ArrowDown, place: 'col-start-2 row-start-3' },
] as const

// The grid makes the refraction visible against a plain background.
const rows = 11
function fade(i: number) {
  const x = (i % 13 - 6) / 6.5
  const y = (Math.floor(i / 13) - (rows - 1) / 2) / (rows / 2)
  return Math.min(1, Math.max(0, (1 - Math.hypot(x, y)) / 0.45))
}
</script>

<template>
  <div class="relative isolate flex h-[34rem] w-full max-w-xl items-center justify-center">
    <div aria-hidden="true" class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
      <span v-for="i in 13 * rows" :key="i" class="relative size-10" :style="{ opacity: fade(i - 1) }">
        <span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
        <span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
      </span>
    </div>
    <div class="grid grid-cols-3 grid-rows-3 gap-2">
      <div v-for="{ side, label, icon, place } in sides" :key="side" :class="place">
        <GlassMenu>
          <GlassMenuTrigger :aria-label="label" class="w-12 px-0"><component :is="icon" /></GlassMenuTrigger>
          <GlassMenuContent :side="side" align="center">
            <GlassMenuItem>Rename</GlassMenuItem>
            <GlassMenuItem>Duplicate</GlassMenuItem>
            <GlassMenuItem>Archive</GlassMenuItem>
          </GlassMenuContent>
        </GlassMenu>
      </div>
    </div>
  </div>
</template>
