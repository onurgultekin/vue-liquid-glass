<script setup lang="ts">
import { Plus, Minus } from '@lucide/vue'
import { GlassButtonGroup, GlassButtonGroupItem } from 'nuxt-vue-liquid-glass'
</script>

<template>
  <GlassButtonGroup aria-label="Zoom" orientation="vertical" size="lg" material="clear">
    <GlassButtonGroupItem aria-label="Zoom in"><Plus /></GlassButtonGroupItem>
    <GlassButtonGroupItem aria-label="Zoom out"><Minus /></GlassButtonGroupItem>
  </GlassButtonGroup>
</template>
