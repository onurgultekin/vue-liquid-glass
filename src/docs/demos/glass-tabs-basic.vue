<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { GlassTabs, GlassCounter } from 'nuxt-vue-liquid-glass'

const distance: Record<string, number> = { day: 8.4, week: 52.1, month: 214, year: 2480 }
const range = ref('week')
const options = Object.keys(distance).map((value) => ({
  value,
  label: value.charAt(0).toUpperCase() + value.slice(1),
}))

// Four large segments need more space than the narrowest phones provide.
const narrow = ref(false)
let query: MediaQueryList
function resize() {
  narrow.value = query.matches
}
onMounted(() => {
  query = matchMedia('(max-width: 359px)')
  resize()
  query.addEventListener('change', resize)
})
onUnmounted(() => query?.removeEventListener('change', resize))
</script>

<template>
  <div class="flex flex-col items-center gap-8">
    <div class="text-center">
      <p class="text-6xl font-semibold tracking-tight text-neutral-900 tabular-nums dark:text-white">
        <GlassCounter :value="distance[range]!" locales="en-US" />
        <span class="ml-1.5 text-2xl font-medium text-neutral-500">km</span>
      </p>
      <p class="mt-2 text-sm text-neutral-600 dark:text-neutral-400">Distance this {{ range }}</p>
    </div>
    <GlassTabs v-model="range" aria-label="Range" :size="narrow ? 'sm' : 'lg'" :options="options" />
  </div>
</template>
