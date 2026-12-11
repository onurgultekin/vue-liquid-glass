<script setup lang="ts">
import { h } from 'vue'
import { Play } from '@lucide/vue'
import { GlassButton } from 'nuxt-vue-liquid-glass'

const COLS = 13
const ROWS = 7

// Fade the grid lines from full opacity at the center to transparent at the edge.
const fade = (col: number, row: number) => {
  const distance = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2))
  return Math.min(1, Math.max(0, (1 - distance) / 0.45))
}
</script>

<template>
  <div class="relative isolate flex h-72 w-full max-w-xl items-center justify-center">
    <div aria-hidden="true" class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
      <span v-for="(_, i) in COLS * ROWS" :key="i" class="relative size-10" :style="{ opacity: fade(i % COLS, Math.floor(i / COLS)) }">
        <span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
        <span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
      </span>
    </div>
    <GlassButton size="xl" :tint="0" :icon="h(Play)" icon-position="start">Play</GlassButton>
  </div>
</template>
