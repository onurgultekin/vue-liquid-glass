<script setup lang="ts">
import { ref } from 'vue'
import { GlassTabs, GlassCounter } from 'nuxt-vue-liquid-glass'

const distance: Record<string, number> = { day: 8.4, week: 52.1, month: 214, year: 2480 }
const range = ref('week')
const options = Object.keys(distance).map(value => ({
  value, label: value.charAt(0).toUpperCase() + value.slice(1)
}))
</script>

<template>
  <div class="flex flex-col items-center gap-6">
    <p class="text-4xl font-semibold tracking-tight"><GlassCounter :value="distance[range]!" locales="en-US" /> km</p>
    <GlassTabs v-model="range" aria-label="Range" :options="options" />
  </div>
</template>
