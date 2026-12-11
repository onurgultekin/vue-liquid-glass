<script setup lang="ts">
import { h, ref } from 'vue'
import { FilePen, X } from '@lucide/vue'
import {
  createAlertDialogController, GlassButton, GlassDialog, GlassDialogClose,
  GlassDialogContent, GlassDialogDescription, GlassDialogFooter, GlassDialogTitle,
} from 'nuxt-vue-liquid-glass'

const close = createAlertDialogController()
const result = ref('')
async function ask() {
  const { returnValue } = await close.open()
  if (returnValue === 'save') result.value = 'Saved and closed'
  if (returnValue === 'discard') result.value = 'Closed without saving'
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
    <GlassButton v-if="result" size="lg" :icon="h(FilePen)" icon-position="start" @click="result = ''">
      {{ result }}
    </GlassButton>
    <GlassButton v-else size="lg" :icon="h(X)" icon-position="start" @click="void ask()">
      Close Draft
    </GlassButton>
    <GlassDialog alert :controller="close">
      <GlassDialogContent>
        <GlassDialogTitle>Save the changes to “Spring launch”?</GlassDialogTitle>
        <GlassDialogDescription>If you don’t, they will be lost.</GlassDialogDescription>
        <GlassDialogFooter>
          <GlassDialogClose>Cancel</GlassDialogClose>
          <GlassDialogClose variant="destructive" value="discard">Don’t Save</GlassDialogClose>
          <GlassDialogClose variant="solid" value="save">Save</GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  </div>
</template>
