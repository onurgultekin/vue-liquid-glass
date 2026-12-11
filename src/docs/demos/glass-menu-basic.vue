<script setup lang="ts">
import { Ellipsis, Heart, Share2, Download, FolderInput, Trash2 } from '@lucide/vue'
import { GlassMenu, GlassMenuContent, GlassMenuItem, GlassMenuTrigger, GlassMenuSub, GlassMenuSubTrigger, GlassMenuSubContent, GlassMenuSeparator } from 'nuxt-vue-liquid-glass'

// The grid makes the refraction visible against a plain background.
const rows = 9
function fade(i: number) {
  const x = (i % 13 - 6) / 6.5
  const y = (Math.floor(i / 13) - (rows - 1) / 2) / (rows / 2)
  return Math.min(1, Math.max(0, (1 - Math.hypot(x, y)) / 0.45))
}
</script>

<template>
  <div class="relative isolate flex h-[26rem] w-full max-w-xl items-center justify-center">
    <div aria-hidden="true" class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
      <span v-for="i in 13 * rows" :key="i" class="relative size-10" :style="{ opacity: fade(i - 1) }">
        <span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
        <span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
      </span>
    </div>
    <GlassMenu>
      <GlassMenuTrigger aria-label="More" class="w-12 px-0"><Ellipsis /></GlassMenuTrigger>
      <GlassMenuContent align="center">
        <GlassMenuItem><Heart /> Save to library</GlassMenuItem>
        <GlassMenuItem><Share2 /> Share</GlassMenuItem>
        <GlassMenuItem><Download /> Download</GlassMenuItem>
        <GlassMenuSub>
          <GlassMenuSubTrigger><FolderInput /> Move to</GlassMenuSubTrigger>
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
  </div>
</template>
