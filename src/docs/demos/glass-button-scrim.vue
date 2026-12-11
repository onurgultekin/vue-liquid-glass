<script setup lang="ts">
import { GlassButton } from 'nuxt-vue-liquid-glass'
</script>

<template>
  <div class="relative flex h-48 w-full max-w-sm items-center justify-center overflow-hidden rounded-3xl bg-orange-500">
    <div class="absolute inset-y-0 right-10 w-1/2 rounded-full bg-pink-500" />
    <div class="absolute inset-0 bg-black/30" />
    <GlassButton :tint="0.1" size="xl">Explore</GlassButton>
  </div>
</template>
