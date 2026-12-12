<script setup lang="ts">
import { computed, ref } from 'vue'
import { Disc3, Heart, ListMusic, Radio } from '@lucide/vue'
import { GlassDock } from 'nuxt-vue-liquid-glass'

const icons = { albums: Disc3, radio: Radio, playlists: ListMusic, liked: Heart }
const items = [
  { value: 'albums', label: 'Albums', count: 32 },
  { value: 'radio', label: 'Radio', disabled: true },
  { value: 'playlists', label: 'Playlists', count: 8 },
  { value: 'liked', label: 'Liked', count: 154 },
] as const
const library = ref('playlists')
const page = computed(() => items.find(item => item.value === library.value)!)
</script>

<template>
  <div class="flex w-full max-w-[300px] flex-col items-center gap-6 rounded-[28px] p-5 text-white"
    style="background: radial-gradient(ellipse at 85% 95%, #fc9542, transparent 55%), linear-gradient(140deg, #2b105d, #90228b 65%, #f54572)">
    <div class="flex w-full items-center justify-between">
      <div aria-live="polite">
        <p class="text-3xl font-semibold tracking-tight">{{ 'count' in page && page.count }}</p>
        <p class="text-sm font-medium">{{ page.label }}</p>
      </div>
      <button type="button" class="cursor-pointer rounded-full bg-white/20 px-3 py-2 text-xs font-medium hover:bg-white/30"
        @click="library = library === 'liked' ? 'albums' : 'liked'">
        {{ library === 'liked' ? 'All albums' : 'Show liked' }}
      </button>
    </div>
    <GlassDock v-model="library" :items="items" compact aria-label="Music library">
      <template #icon="{ item, selected }">
        <component :is="icons[item.value as keyof typeof icons]" :stroke-width="selected ? 2.6 : 1.8" />
      </template>
    </GlassDock>
  </div>
</template>
