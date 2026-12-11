<script setup lang="ts">
import { GlassBadge } from 'nuxt-vue-liquid-glass'

const apps = [
  { name: 'Notes', tile: 'bg-yellow-400', badge: 'bg-neutral-900 text-white', dot: '#ffd60a', label: 'Beta' },
  { name: 'Radio', tile: 'bg-pink-500', badge: 'bg-white text-neutral-900', dot: '#ff375f', label: 'Live' },
  { name: 'Studio', tile: 'bg-blue-600', badge: 'bg-amber-400 text-neutral-900', dot: '#ffffff', label: 'Pro' },
]
</script>

<template>
  <div class="flex flex-wrap justify-center gap-10">
    <div v-for="app in apps" :key="app.name" class="flex flex-col items-center gap-3">
      <div class="relative size-24 rounded-[30px]" :class="app.tile">
        <GlassBadge class="absolute -top-2 -right-3" :class="app.badge" :dot-color="app.dot">{{ app.label }}</GlassBadge>
      </div>
      <span class="text-sm">{{ app.name }}</span>
    </div>
  </div>
</template>
