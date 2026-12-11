<script setup lang="ts">
import { ref } from 'vue'
import { GlassActionButton } from 'nuxt-vue-liquid-glass'

const run = ref(0)
const colors = ['#061d78', '#0d59cc', '#129afb', '#84dbff']
const deploy = () => new Promise(resolve => setTimeout(resolve, 1400))
</script>

<template>
  <div class="flex flex-col items-center gap-6">
    <GlassActionButton size="lg" material="tinted" class="bg-blue-600 text-white"
      :reset-key="run" pending-label="Deploying" success-label="Deployed"
      :on-action="deploy" :sweep="{ from: 'center', colors }">
      Deploy to production
    </GlassActionButton>
    <button class="text-xs underline" @click="run++">Start over</button>
  </div>
</template>
