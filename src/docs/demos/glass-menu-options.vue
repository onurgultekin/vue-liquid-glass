<script setup lang="ts">
import { GlassMenu, GlassMenuContent, GlassMenuItem, GlassMenuTrigger, GlassMenuCheckboxItem, GlassMenuRadioGroup, GlassMenuRadioItem, GlassMenuGroup, GlassMenuLabel, GlassMenuSeparator, GlassMenuShortcut } from 'nuxt-vue-liquid-glass'
</script>

<template>
  <GlassMenu>
    <GlassMenuTrigger>View</GlassMenuTrigger>
    <GlassMenuContent>
      <GlassMenuGroup>
        <GlassMenuLabel>Layout</GlassMenuLabel>
        <GlassMenuRadioGroup default-value="list">
          <GlassMenuRadioItem value="list">List</GlassMenuRadioItem>
          <GlassMenuRadioItem value="grid">Grid</GlassMenuRadioItem>
        </GlassMenuRadioGroup>
      </GlassMenuGroup>
      <GlassMenuSeparator />
      <GlassMenuCheckboxItem value="sidebar" :default-checked="true">Show sidebar</GlassMenuCheckboxItem>
      <GlassMenuItem>Zoom in <GlassMenuShortcut>⌘+</GlassMenuShortcut></GlassMenuItem>
    </GlassMenuContent>
  </GlassMenu>
</template>
