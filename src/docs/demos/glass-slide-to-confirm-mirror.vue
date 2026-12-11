<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { AlarmClock } from '@lucide/vue'
import { GlassSlideToConfirm } from 'nuxt-vue-liquid-glass'

// Read after mount to keep the server's clock out of the preview.
const time = ref('')
const clock = () => {
  time.value = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
}
let timer: ReturnType<typeof setInterval>
onMounted(() => {
  clock()
  timer = setInterval(clock, 1000)
})
onUnmounted(() => clearInterval(timer))
</script>

<template>
  <div class="@container w-full max-w-2xl">
    <div class="flex flex-col items-center gap-8 @lg:flex-row @lg:justify-between">
      <div class="flex flex-col items-center @lg:items-start">
        <p class="flex items-center gap-2 text-lg text-neutral-600 dark:text-neutral-400">
          <AlarmClock class="size-5" />
          <span>
            <span class="font-light">Time to</span>
            <span class="font-display">wake up</span>
          </span>
        </p>
        <p
          class="mt-1 text-7xl font-semibold tracking-tight text-neutral-900 tabular-nums dark:text-white"
          :class="{ invisible: !time }"
        >
          {{ time || '00:00' }}
        </p>
      </div>
      <div class="flex w-full max-w-72 flex-col gap-3">
        <button
          type="button"
          class="h-24 w-full cursor-pointer rounded-full bg-orange-500 text-xl font-semibold text-white transition-transform duration-150 outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2 motion-safe:active:scale-[0.97]"
        >
          Snooze
        </button>
        <GlassSlideToConfirm
          size="xl"
          :fill="false"
          mirror
          fill-class-name="bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
          success-label="Stopped"
          :reset-after="2600"
          :on-confirm="() => {}"
        >
          <template #icon><span class="size-7 rounded-md bg-current" /></template>
          Slide to stop
        </GlassSlideToConfirm>
      </div>
    </div>
  </div>
</template>
