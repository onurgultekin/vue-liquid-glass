<script setup lang="ts">
import { Play } from '@lucide/vue'
import { GlassButton } from 'nuxt-vue-liquid-glass'
</script>

<template>
  <GlassButton size="xl" :tint="0" icon-position="start">
    <template #icon><Play fill="currentColor" /></template>
    Play
  </GlassButton>
</template>
