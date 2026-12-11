<script setup lang="ts">
import { Mail } from '@lucide/vue'
import { GlassBadge } from 'nuxt-vue-liquid-glass'
</script>

<template>
  <div class="relative rounded-3xl bg-blue-500 p-5 text-white">
    <Mail :size="38" />
    <GlassBadge class="absolute -top-2 -right-4 bg-red-600">24</GlassBadge>
  </div>
</template>
