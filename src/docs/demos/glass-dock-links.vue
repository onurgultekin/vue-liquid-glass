<script setup lang="ts">
import { h, onBeforeUnmount, onMounted, ref } from 'vue'
import { Coffee, Music2, Sun } from '@lucide/vue'
import { GlassDock } from 'nuxt-vue-liquid-glass'

const stops = [
  { value: 'coffee', label: 'Coffee', icon: h(Coffee), href: '#dock-coffee', time: '09:30', plan: 'Pastries on the pier' },
  { value: 'beach', label: 'Beach', icon: h(Sun), href: '#dock-beach', time: '12:00', plan: 'Swim at the cove' },
  { value: 'music', label: 'Music', icon: h(Music2), href: '#dock-music', time: '21:00', plan: 'Jazz on the roof' },
]
const current = ref('coffee')
const readHash = () => {
  current.value = stops.find(item => item.href === location.hash)?.value ?? 'coffee'
}
onMounted(() => {
  readHash()
  window.addEventListener('hashchange', readHash)
})
onBeforeUnmount(() => window.removeEventListener('hashchange', readHash))
</script>

<template>
  <div class="flex w-full max-w-[276px] flex-col items-center gap-5">
    <ol class="grid w-full gap-1.5">
      <li v-for="item in stops" :id="item.href.slice(1)" :key="item.value"
        class="flex scroll-mt-[36vh] items-center gap-4 rounded-2xl px-4 py-3 text-sm font-medium"
        :class="item.value === current ? 'bg-blue-600 text-white' : 'bg-black/5 dark:bg-white/5'">
        <time class="font-mono text-xs">{{ item.time }}</time>
        {{ item.plan }}
      </li>
    </ol>
    <GlassDock :model-value="current" :items="stops" aria-label="Day plan" />
  </div>
</template>
