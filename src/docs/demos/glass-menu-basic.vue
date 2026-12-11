<script setup lang="ts">
import { Ellipsis, Bookmark, Share2, Download, Folder, Trash2 } from '@lucide/vue'
import { GlassMenu, GlassMenuContent, GlassMenuItem, GlassMenuTrigger, GlassMenuSub, GlassMenuSubTrigger, GlassMenuSubContent, GlassMenuSeparator } from 'nuxt-vue-liquid-glass'
</script>

<template>
  <GlassMenu>
    <GlassMenuTrigger aria-label="More" class="w-12 px-0"><Ellipsis /></GlassMenuTrigger>
    <GlassMenuContent align="center">
      <GlassMenuItem><Bookmark /> Save to library</GlassMenuItem>
      <GlassMenuItem><Share2 /> Share</GlassMenuItem>
      <GlassMenuItem><Download /> Download</GlassMenuItem>
      <GlassMenuSub>
        <GlassMenuSubTrigger><Folder /> Move to</GlassMenuSubTrigger>
        <GlassMenuSubContent>
          <GlassMenuItem>Favourites</GlassMenuItem>
          <GlassMenuItem>Archive</GlassMenuItem>
          <GlassMenuItem>New folder…</GlassMenuItem>
        </GlassMenuSubContent>
      </GlassMenuSub>
      <GlassMenuSeparator />
      <GlassMenuItem destructive><Trash2 /> Delete</GlassMenuItem>
    </GlassMenuContent>
  </GlassMenu>
</template>
