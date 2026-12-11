<script setup lang="ts">
import { GlassSlideToConfirm } from 'nuxt-vue-liquid-glass'

const send = () => new Promise((resolve) => setTimeout(resolve, 1400))
</script>

<template>
  <GlassSlideToConfirm class="max-w-64" size="xl" pending-label="Sending" success-label="Sent" :reset-after="2600" :on-confirm="send">
    Send
  </GlassSlideToConfirm>
</template>
