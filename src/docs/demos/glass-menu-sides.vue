<script setup lang="ts">
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from '@lucide/vue'
import { GlassMenu, GlassMenuContent, GlassMenuItem, GlassMenuTrigger } from 'nuxt-vue-liquid-glass'

const sides = ['left', 'top', 'bottom', 'right'] as const
const icons = { left: ArrowLeft, top: ArrowUp, bottom: ArrowDown, right: ArrowRight }
</script>

<template>
  <div class="flex gap-3">
    <GlassMenu v-for="side in sides" :key="side">
      <GlassMenuTrigger :aria-label="side" class="w-12 px-0"><component :is="icons[side]" /></GlassMenuTrigger>
      <GlassMenuContent :side="side" align="center">
        <GlassMenuItem>Rename</GlassMenuItem>
        <GlassMenuItem>Duplicate</GlassMenuItem>
        <GlassMenuItem>Archive</GlassMenuItem>
      </GlassMenuContent>
    </GlassMenu>
  </div>
</template>
