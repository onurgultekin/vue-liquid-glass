<script setup lang="ts">
import { GlassActionButton } from 'nuxt-vue-liquid-glass'

const wait = () => new Promise(resolve => setTimeout(resolve, 900))
async function fail() {
  await wait()
  throw new Error('Offline')
}
</script>

<template>
  <div class="flex flex-wrap justify-center gap-6">
    <GlassActionButton :on-action="wait" pending-label="Adding" success-label="Added" :reset-after="2400" material="tinted" class="bg-blue-600 text-white">Add to cart</GlassActionButton>
    <GlassActionButton :on-action="fail" pending-label="Sending" error-label="Not sent, retry" material="tinted" class="bg-red-600 text-white">Send (fails)</GlassActionButton>
  </div>
</template>
