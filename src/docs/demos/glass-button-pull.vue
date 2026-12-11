<script setup lang="ts">
import { GlassButton } from 'nuxt-vue-liquid-glass'
</script>

<template>
  <div class="flex flex-wrap justify-center gap-8">
    <GlassButton size="lg">Drag me</GlassButton>
    <GlassButton size="lg" :pull="false">Fixed</GlassButton>
  </div>
</template>
