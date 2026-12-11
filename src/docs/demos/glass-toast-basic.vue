<script setup lang="ts">
import { h, onBeforeUnmount } from 'vue'
import { Bell } from '@lucide/vue'
import { GlassButton, GlassToaster, createToaster } from 'nuxt-vue-liquid-glass'

const toast = createToaster()
const news = [
  { title: 'Event created', description: 'Friday, June 12 at 10:00', action: 'Undo' },
  { title: 'Message sent', description: 'To the whole design team', action: 'Undo' },
  { title: 'Hollis joined the board', description: 'They can edit the launch plan', action: 'Open' },
  { title: 'Invoice sent', description: 'Inès Moreau · $240.00', action: 'View' },
]
let count = 0
function notify() {
  const item = news[count++ % news.length]
  toast(item.title, { description: item.description, action: { label: item.action } })
}
onBeforeUnmount(() => toast.dismiss())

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
    <GlassButton size="lg" :icon="h(Bell)" icon-position="start" @click="notify">Notify</GlassButton>
    <GlassToaster :toaster="toast" title="Notifications" />
  </div>
</template>
