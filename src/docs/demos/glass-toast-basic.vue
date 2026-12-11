<script setup lang="ts">
import { GlassButton, GlassToaster, createToaster } from 'nuxt-vue-liquid-glass'

const toast = createToaster()
function notify() {
  toast('Changes saved', { description: 'Your board is up to date.' })
}
</script>

<template>
  <div>
    <GlassButton size="lg" @click="notify">Notify</GlassButton>
    <GlassToaster :toaster="toast" title="Notifications" />
  </div>
</template>
