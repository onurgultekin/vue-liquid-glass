<script setup lang="ts">
import { GlassButton } from 'nuxt-vue-liquid-glass'
</script>

<template>
  <div class="flex flex-wrap items-center justify-center gap-3 text-white">
    <GlassButton size="sm" material="tinted" class="bg-orange-600">Small</GlassButton>
    <GlassButton material="tinted" class="bg-rose-600">Medium</GlassButton>
    <GlassButton size="lg" material="tinted" class="bg-blue-600">Large</GlassButton>
    <GlassButton size="xl" material="tinted" class="bg-neutral-950">Extra large</GlassButton>
  </div>
</template>
