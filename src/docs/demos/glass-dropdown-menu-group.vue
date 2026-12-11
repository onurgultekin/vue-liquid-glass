<script setup lang="ts">
import { ArrowLeft, Archive, Flag, Clock, Ellipsis, MailOpen, Tag, BellOff, Trash2 } from '@lucide/vue'
import {
  GlassButtonGroup, GlassButtonGroupItem, GlassDropdownMenu, GlassDropdownMenuTrigger,
  GlassDropdownMenuContent, GlassDropdownMenuItem, GlassDropdownMenuSeparator,
} from 'nuxt-vue-liquid-glass'

// The grid makes the refraction visible against a plain background.
const rows = 7
function fade(i: number) {
  const x = (i % 13 - 6) / 6.5
  const y = (Math.floor(i / 13) - (rows - 1) / 2) / (rows / 2)
  return Math.min(1, Math.max(0, (1 - Math.hypot(x, y)) / 0.45))
}
</script>

<template>
  <div class="@container relative isolate flex h-72 w-full max-w-xl items-center justify-center">
    <div aria-hidden="true" class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
      <span v-for="i in 13 * rows" :key="i" class="relative size-10" :style="{ opacity: fade(i - 1) }">
        <span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
        <span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
      </span>
    </div>
    <GlassButtonGroup aria-label="Message">
      <GlassButtonGroup class="bg-neutral-900 text-white">
        <GlassButtonGroupItem aria-label="Back" class="px-0"><ArrowLeft /></GlassButtonGroupItem>
      </GlassButtonGroup>
      <GlassButtonGroup>
        <GlassButtonGroupItem class="@max-[440px]:px-0">
          <Archive /><span class="@max-[440px]:sr-only">Archive</span>
        </GlassButtonGroupItem>
        <GlassButtonGroupItem class="@max-[440px]:px-0">
          <Flag /><span class="@max-[440px]:sr-only">Report</span>
        </GlassButtonGroupItem>
      </GlassButtonGroup>
      <GlassButtonGroup material="clear">
        <GlassButtonGroupItem class="@max-[440px]:px-0">
          <Clock /><span class="@max-[440px]:sr-only">Snooze</span>
        </GlassButtonGroupItem>
      </GlassButtonGroup>
      <GlassDropdownMenu over="center">
        <GlassButtonGroup>
          <GlassDropdownMenuTrigger as-child>
            <GlassButtonGroupItem aria-label="More" class="px-0"><Ellipsis /></GlassButtonGroupItem>
          </GlassDropdownMenuTrigger>
        </GlassButtonGroup>
        <GlassDropdownMenuContent>
          <GlassDropdownMenuItem><MailOpen /> Mark as read</GlassDropdownMenuItem>
          <GlassDropdownMenuItem><Tag /> Add label</GlassDropdownMenuItem>
          <GlassDropdownMenuItem><BellOff /> Mute thread</GlassDropdownMenuItem>
          <GlassDropdownMenuSeparator />
          <GlassDropdownMenuItem destructive><Trash2 /> Delete</GlassDropdownMenuItem>
        </GlassDropdownMenuContent>
      </GlassDropdownMenu>
    </GlassButtonGroup>
  </div>
</template>
