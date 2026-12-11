<script setup lang="ts">
import { ref } from 'vue'
import { RotateCcw } from '@lucide/vue'
import { GlassActionButton } from 'nuxt-vue-liquid-glass'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// The wave in blue: deep, vivid, light and pale, as `colors` reads them.
const BLUE = ['#0b3fb8', '#0a6cff', '#5aa9ff', '#d6e9ff']
const run = ref(0)
</script>

<template>
  <div class="flex flex-col items-center gap-6">
    <GlassActionButton
      :reset-key="run"
      size="lg"
      material="tinted"
      class="bg-[#0a6cff] text-white"
      pending-label="Deploying"
      success-label="Deployed"
      :on-action="() => wait(1400)"
      :sweep="{ from: 'center', colors: BLUE }"
    >
      Deploy to production
    </GlassActionButton>
    <button
      type="button"
      @click="run++"
      class="flex cursor-pointer items-center gap-1.5 text-sm text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
    >
      <RotateCcw class="size-3.5" />
      Start over
    </button>
  </div>
</template>
