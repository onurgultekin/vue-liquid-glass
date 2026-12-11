<script setup lang="ts">
import { GlassButton } from 'nuxt-vue-liquid-glass'
</script>

<template>
  <div class="flex flex-col items-center gap-10">
    <div class="flex flex-wrap items-center justify-center gap-3">
      <GlassButton material="tinted" size="lg" class="bg-blue-600 text-white">Continue</GlassButton>
      <GlassButton material="tinted" size="lg" class="bg-neutral-900 text-white dark:bg-white dark:text-neutral-900">
        Publish
      </GlassButton>
      <GlassButton material="tinted" size="lg" class="bg-rose-600 text-white">Delete</GlassButton>
      <GlassButton material="tinted" size="lg" class="border border-black/15 bg-white text-neutral-900">Cancel</GlassButton>
    </div>
    <div class="flex flex-wrap items-center justify-center gap-3">
      <GlassButton material="tinted" size="sm" class="bg-emerald-600 text-white">Small</GlassButton>
      <GlassButton material="tinted" size="md" class="bg-emerald-600 text-white">Medium</GlassButton>
      <GlassButton material="tinted" size="lg" class="bg-emerald-600 text-white">Large</GlassButton>
      <GlassButton material="tinted" size="xl" class="bg-emerald-600 text-white">Extra large</GlassButton>
    </div>
  </div>
</template>
