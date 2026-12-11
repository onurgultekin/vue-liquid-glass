<script setup lang="ts">
import { h, onBeforeUnmount, ref } from 'vue'
import { Mail } from '@lucide/vue'
import {
  GlassButton, GlassToaster, createToaster, GlassToast, GlassToastTitle, GlassToastDescription, GlassToastAction,
} from 'nuxt-vue-liquid-glass'

const messages = [
  { title: 'Hollis Grant', description: 'Can you review the draft before noon?', data: { initials: 'HG', color: '#2563eb' } },
  { title: 'Inès Moreau', description: 'The invoice went out this morning.', data: { initials: 'IM', color: '#db2777' } },
  { title: 'Tomás Rey', description: 'Lunch at one? The usual place.', data: { initials: 'TR', color: '#059669' } },
]
type Sender = (typeof messages)[number]['data']
const toast = createToaster({ duration: 8000 })
const replied = ref('')
let count = 0
function receive() {
  const message = messages[count++ % messages.length]
  toast({ ...message, action: { label: 'Reply', onAction: () => { replied.value = message.title } } })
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
  <div class="relative isolate flex h-[22rem] w-full max-w-xl flex-col items-center justify-center gap-4">
    <div aria-hidden="true" class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
      <span v-for="i in 13 * rows" :key="i" class="relative size-10" :style="{ opacity: fade(i - 1) }">
        <span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
        <span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
      </span>
    </div>
    <GlassButton size="lg" :icon="h(Mail)" icon-position="start" @click="receive">New message</GlassButton>
    <p aria-live="polite" class="h-5 text-sm text-neutral-500 dark:text-neutral-400">
      {{ replied && 'Replying to ' + replied }}
    </p>
    <GlassToaster v-slot="{ toast: message }" :toaster="toast" side="bottom" align="center" aria-label="Messages">
      <GlassToast>
        <template #icon>
          <span aria-hidden="true" class="grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold text-white"
          :style="{ background: (message.data as Sender).color }">{{ (message.data as Sender).initials }}</span>
        </template>
        <div class="flex min-w-0 flex-1 flex-col gap-0.5">
          <GlassToastTitle />
          <GlassToastDescription />
        </div>
        <GlassToastAction />
      </GlassToast>
    </GlassToaster>
  </div>
</template>
