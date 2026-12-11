<script setup lang="ts">
import { h } from 'vue'
import { Plus } from '@lucide/vue'
import { GlassButton } from 'nuxt-vue-liquid-glass'
</script>

<template>
  <div class="relative isolate flex h-72 w-full max-w-2xl flex-wrap items-center justify-center gap-4 overflow-hidden rounded-3xl">
    <div aria-hidden="true" class="absolute inset-0 -z-10 flex flex-col justify-between">
      <span v-for="(_, i) in 33" :key="i" class="h-px bg-black/10 dark:bg-white/10" />
    </div>
    <GlassButton size="xl" :tint="0.3" class="rounded-2xl" :icon="h(Plus)" icon-position="start">New project</GlassButton>
    <GlassButton size="xl" material="tinted" class="rounded-2xl bg-neutral-900 text-white dark:bg-white dark:text-neutral-900">
      Open
    </GlassButton>
  </div>
</template>
