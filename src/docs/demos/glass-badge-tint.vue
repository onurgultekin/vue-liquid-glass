<script setup lang="ts">
import { GlassBadge } from 'nuxt-vue-liquid-glass'

const bands = ['bg-[#0a84ff]', 'bg-[#ff375f]', 'bg-[#ffd60a]', 'bg-[#30d158]']
</script>

<template>
  <div class="relative isolate w-full max-w-sm overflow-hidden rounded-[32px] p-7 pt-36">
    <div aria-hidden="true" class="absolute inset-0 -z-10 flex">
      <span v-for="band in bands" :key="band" :class="`flex-1 ${band}`" />
    </div>
    <p class="text-2xl font-semibold tracking-tight text-white">Colour Fields</p>
    <p class="mt-1 text-[15px] text-white/80">Tonight, 21:00 · Hall B</p>
    <GlassBadge class="absolute top-5 left-5 w-24 bg-black text-white" :tint="0.35" :speed="0.25" dot-color="#ffd60a">
      Sold out
    </GlassBadge>
  </div>
</template>
