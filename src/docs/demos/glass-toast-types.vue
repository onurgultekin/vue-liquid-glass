<script setup lang="ts">
import { onBeforeUnmount } from 'vue'
import { GlassButton, GlassToaster, createToaster } from 'nuxt-vue-liquid-glass'

const toast = createToaster()
let uploads = 0
// Simulate a two-second upload. Every second attempt fails so the Retry action can be tested.
const upload = () => new Promise<void>((resolve, reject) => {
  setTimeout(++uploads % 2 ? resolve : () => reject(new Error('Network error')), 2000)
})
function send() {
  toast.promise(upload, {
    loading: 'Uploading photos…',
    success: { title: 'Photos uploaded', description: '12 photos added to Summer trip' },
    error: {
      title: 'Upload failed', description: 'Check your connection and try again.',
      action: { label: 'Retry', onAction: send },
    },
  })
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
    <div class="flex max-w-sm flex-wrap justify-center gap-3">
      <GlassButton @click="toast.success('Changes saved')">Success</GlassButton>
      <GlassButton @click="toast.info('A new version is ready', { description: 'Reload the page to use it.' })">Info</GlassButton>
      <GlassButton @click="toast.warning('Storage is almost full')">Warning</GlassButton>
      <GlassButton @click="toast.error('Changes not saved', { description: 'You are offline. Reconnect, then try again.' })">Error</GlassButton>
      <GlassButton @click="send">Promise</GlassButton>
    </div>
    <GlassToaster :toaster="toast" side="bottom" align="end" />
  </div>
</template>
