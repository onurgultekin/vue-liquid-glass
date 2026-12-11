<script setup lang="ts">
import { ref } from 'vue'
import { GlassSlideToConfirm } from 'nuxt-vue-liquid-glass'

const time = ref('07:00')
function snooze() { time.value = '07:09' }
function stop() { time.value = '07:00' }
</script>

<template>
  <div class="flex w-full max-w-xs flex-col items-center gap-6">
    <span class="text-6xl font-medium tabular-nums">{{ time }}</span>
    <button class="rounded-full bg-orange-500 px-8 py-3 font-semibold text-white" @click="snooze">Snooze</button>
    <GlassSlideToConfirm size="xl" :fill="false" mirror success-label="Stopped" :reset-after="2600" :on-confirm="stop">
      Slide to stop
    </GlassSlideToConfirm>
  </div>
</template>
