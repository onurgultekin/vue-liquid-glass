<script setup lang="ts">
import { Plus, Mic } from '@lucide/vue'
import { GlassButton } from 'nuxt-vue-liquid-glass'

const TICKS = 61
</script>

<template>
  <div class="relative isolate flex h-72 w-full max-w-xl items-center justify-center gap-4 overflow-hidden">
    <div aria-hidden="true" class="absolute top-1/2 left-1/2 -z-10 flex -translate-x-1/2 -translate-y-1/2 items-center gap-[7px]">
      <span
        v-for="(_, i) in TICKS"
        :key="i"
        :class="`w-px bg-black/15 dark:bg-white/15 ${i % 10 === 0 ? 'h-28' : i % 5 === 0 ? 'h-20' : 'h-10'}`"
        :style="{ opacity: Math.min(1, (1 - Math.abs(i - (TICKS - 1) / 2) / ((TICKS - 1) / 2)) / 0.4) }"
      />
    </div>
    <GlassButton size="lg" :tint="0.2" aria-label="Add" class="w-12 !px-0">
      <Plus />
    </GlassButton>
    <GlassButton size="lg" :tint="0.2">Hold and drag</GlassButton>
    <GlassButton
      size="lg"
      material="tinted"
      aria-label="Record"
      class="w-12 bg-neutral-900 !px-0 text-white dark:bg-white dark:text-neutral-900"
    >
      <Mic />
    </GlassButton>
  </div>
</template>
