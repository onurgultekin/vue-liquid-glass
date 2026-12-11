<script setup lang="ts">
import { h, ref } from 'vue'
import { RotateCcw, Trash2 } from '@lucide/vue'
import {
  Checkbox, createConfirm, GlassButton, GlassDialog, GlassDialogClose, GlassDialogContent,
  GlassDialogDescription, GlassDialogFooter, GlassDialogIcon, GlassDialogTitle,
} from 'nuxt-vue-liquid-glass'

const ask = createConfirm()
const emptied = ref(false)
const suppress = ref(false)
let asking = true

async function empty() {
  if (asking && !await ask()) return
  emptied.value = true
  if (suppress.value) asking = false
}

// The grid makes the refraction visible against a plain background.
const rows = 7
function fade(i: number) {
  const x = (i % 13 - 6) / 6.5
  const y = (Math.floor(i / 13) - (rows - 1) / 2) / (rows / 2)
  return Math.min(1, Math.max(0, (1 - Math.hypot(x, y)) / 0.45))
}
</script>

<template>
  <div class="relative isolate flex h-[22rem] w-full max-w-xl items-center justify-center">
    <div aria-hidden="true" class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
      <span v-for="i in 13 * rows" :key="i" class="relative size-10" :style="{ opacity: fade(i - 1) }">
        <span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
        <span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
      </span>
    </div>
    <GlassButton v-if="emptied" size="lg" :icon="h(RotateCcw)" icon-position="start" @click="emptied = false">
      Put them back
    </GlassButton>
    <GlassButton v-else size="lg" :icon="h(Trash2)" icon-position="start" @click="void empty()">
      Empty Trash
    </GlassButton>
    <GlassDialog alert :controller="ask.controller">
      <GlassDialogContent>
        <GlassDialogIcon><Trash2 /></GlassDialogIcon>
        <GlassDialogTitle>Empty the trash?</GlassDialogTitle>
        <GlassDialogDescription>Three boards will be deleted for good. You can’t undo this.</GlassDialogDescription>
        <div class="flex [&>div]:gap-2 [&_[role=checkbox]]:translate-y-0.5">
          <Checkbox v-model="suppress" label="Don’t ask again" size="sm" />
        </div>
        <GlassDialogFooter>
          <GlassDialogClose>Cancel</GlassDialogClose>
          <GlassDialogClose variant="solid" value="confirm">Empty Trash</GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  </div>
</template>
