<script setup lang="ts">
import { GlassBadge } from 'nuxt-vue-liquid-glass'

const apps = [
  { name: 'Notes', tile: 'bg-[#ffd60a]', badge: 'bg-neutral-900 text-white', dot: '#ffd60a', label: 'Beta' },
  { name: 'Radio', tile: 'bg-[#ff375f]', badge: 'bg-white text-neutral-900', dot: '#ff375f', label: 'Live' },
  { name: 'Studio', tile: 'bg-[#0a84ff]', badge: 'bg-amber-400 text-neutral-900', dot: '#ffffff', label: 'Pro' },
]
</script>

<template>
  <div class="flex flex-wrap items-start justify-center gap-10">
    <div v-for="app in apps" :key="app.name" class="flex flex-col items-center gap-3">
      <div :class="`relative size-28 rounded-[30px] ${app.tile}`">
        <GlassBadge :class="`absolute -top-2 -right-3 ${app.badge}`" :dot-color="app.dot">
          {{ app.label }}
        </GlassBadge>
      </div>
      <p class="text-sm font-medium text-neutral-900 dark:text-white">{{ app.name }}</p>
    </div>
  </div>
</template>
