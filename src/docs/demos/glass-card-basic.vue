<script setup lang="ts">
import { GlassCard } from 'nuxt-vue-liquid-glass'
</script>

<template>
  <div class="relative flex h-80 w-full items-center justify-center overflow-hidden rounded-3xl bg-sky-400">
    <div class="absolute -top-12 right-8 size-60 rounded-full bg-yellow-300" />
    <div class="absolute bottom-0 left-1/4 h-40 w-3/4 rounded-t-full bg-emerald-500" />
    <GlassCard class="w-60 rounded-[34px] p-6">
      <p class="text-lg font-medium">İstanbul</p>
      <p class="mt-1 text-6xl tracking-tight">24°</p>
      <p class="mt-6 text-sm">Sunny · H:26° L:18°</p>
    </GlassCard>
  </div>
</template>
