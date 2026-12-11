<script setup lang="ts">
import { GlassCard } from 'nuxt-vue-liquid-glass'

const stats = { Steps: '7,245', Distance: '5.4 km' }
</script>

<template>
  <div class="relative flex w-full flex-wrap justify-center gap-4 overflow-hidden rounded-3xl bg-violet-500 p-8">
    <div class="absolute inset-y-0 left-1/3 w-56 rounded-full bg-pink-300" />
    <GlassCard v-for="(n, label) in stats" :key="label" class="w-36 rounded-3xl p-5">
      <p>{{ label }}</p><p class="mt-8 text-2xl font-semibold">{{ n }}</p>
    </GlassCard>
  </div>
</template>
