<script setup lang="ts">
import { GlassBadge } from 'nuxt-vue-liquid-glass'
</script>

<template>
  <div class="relative flex h-48 w-44 items-end rounded-3xl bg-sky-400 p-5 text-white">
    <div class="absolute top-8 left-16 h-24 w-12 rounded-xl bg-sky-100" />
    <GlassBadge class="absolute top-4 right-4 bg-red-600">Sale</GlassBadge>
    <span>Cloud · $19</span>
  </div>
</template>
