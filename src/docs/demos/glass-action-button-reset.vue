<script setup lang="ts">
import { h } from 'vue'
import { Plus } from '@lucide/vue'
import { GlassActionButton } from 'nuxt-vue-liquid-glass'

const wait = () => new Promise((resolve) => setTimeout(resolve, 900))
async function fail() {
  await wait()
  throw new Error('Offline')
}
</script>

<template>
  <div class="flex flex-wrap items-center justify-center gap-x-8 gap-y-5">
    <GlassActionButton
      size="lg"
      material="tinted"
      class="bg-blue-600 text-white"
      :icon="h(Plus)"
      pending-label="Adding"
      success-label="Added"
      :reset-after="2400"
      :on-action="wait"
    >
      Add to cart
    </GlassActionButton>
    <GlassActionButton
      size="lg"
      material="tinted"
      class="bg-rose-600 text-white"
      pending-label="Sending"
      error-label="Not sent, retry"
      :on-action="fail"
    >
      Send (fails)
    </GlassActionButton>
  </div>
</template>
