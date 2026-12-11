<script setup lang="ts">
import { ChevronDown, Pencil, Copy, Archive, Trash2 } from '@lucide/vue'
import { GlassDropdownMenu, GlassDropdownMenuTrigger, GlassDropdownMenuContent, GlassDropdownMenuItem, GlassDropdownMenuSeparator } from 'nuxt-vue-liquid-glass'
</script>

<template>
  <GlassDropdownMenu over="center">
    <GlassDropdownMenuTrigger class="h-12 px-6">Options <ChevronDown /></GlassDropdownMenuTrigger>
    <GlassDropdownMenuContent>
      <GlassDropdownMenuItem><Pencil /> Rename</GlassDropdownMenuItem>
      <GlassDropdownMenuItem><Copy /> Duplicate</GlassDropdownMenuItem>
      <GlassDropdownMenuItem><Archive /> Archive</GlassDropdownMenuItem>
      <GlassDropdownMenuSeparator />
      <GlassDropdownMenuItem destructive><Trash2 /> Delete</GlassDropdownMenuItem>
    </GlassDropdownMenuContent>
  </GlassDropdownMenu>
</template>
