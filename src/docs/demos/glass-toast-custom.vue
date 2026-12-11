<script setup lang="ts">
import { GlassButton, GlassToaster, createToaster, GlassToast, GlassToastTitle, GlassToastDescription, GlassToastAction } from 'nuxt-vue-liquid-glass'

const toast = createToaster()
function receive() {
  toast('New message', { description: 'Can you review the new design?', action: { label: 'Dismiss' } })
}
</script>

<template>
  <div>
    <GlassButton @click="receive">New message</GlassButton>
    <GlassToaster :toaster="toast" side="bottom" align="center" aria-label="Messages">
      <GlassToast>
        <GlassToastTitle />
        <GlassToastDescription />
        <GlassToastAction />
      </GlassToast>
    </GlassToaster>
  </div>
</template>
