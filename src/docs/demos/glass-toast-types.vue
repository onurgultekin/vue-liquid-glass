<script setup lang="ts">
import { GlassButton, GlassToaster, createToaster } from 'nuxt-vue-liquid-glass'

const toast = createToaster()
function send() {
  toast.promise(new Promise(resolve => setTimeout(resolve, 1000)), {
    loading: 'Sending…', success: 'Sent', error: 'Not sent',
  })
}
</script>

<template>
  <div class="flex flex-wrap justify-center gap-2">
    <GlassButton @click="toast.success('Changes saved')">Success</GlassButton>
    <GlassButton @click="toast.info('A new version is ready')">Info</GlassButton>
    <GlassButton @click="toast.warning('Storage is almost full')">Warning</GlassButton>
    <GlassButton @click="toast.error('Changes not saved')">Error</GlassButton>
    <GlassButton @click="send">Promise</GlassButton>
    <GlassToaster :toaster="toast" side="bottom" align="end" />
  </div>
</template>
