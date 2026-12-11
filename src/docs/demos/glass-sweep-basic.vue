<script setup lang="ts">
import { h, nextTick, ref } from 'vue'
import { ArrowUp } from '@lucide/vue'
import { GlassActionButton } from 'nuxt-vue-liquid-glass'

const GREEN = ['#009646', '#35ba00', '#8ceb5a', '#c4ff78']
const COLS = 13
const ROWS = 7

// Fade the grid lines from full opacity at the center to transparent at the edge.
const fade = (col: number, row: number) => {
  const distance = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2))
  return Math.min(1, Math.max(0, (1 - distance) / 0.45))
}

const paid = ref(false)
const order = ref(0)
const pay = () => new Promise((resolve) => setTimeout(resolve, 600))
function markPaid() {
  paid.value = true
  return nextTick()
}
function reset() {
  paid.value = false
  order.value++
}
</script>

<template>
  <div class="relative isolate flex h-[22rem] w-full max-w-xl flex-col items-center justify-center gap-6 text-center">
    <div aria-hidden="true" class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
      <span v-for="(_, i) in COLS * ROWS" :key="i" class="relative size-10" :style="{ opacity: fade(i % COLS, Math.floor(i / COLS)) }">
        <span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
        <span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
      </span>
    </div>

    <p class="flex h-10 items-end text-4xl font-semibold tracking-tight text-neutral-900 tabular-nums dark:text-white">
      {{ paid ? 'Paid' : '$48.00' }}
    </p>
    <GlassActionButton
      :reset-key="order"
      size="lg"
      material="tinted"
      class="bg-neutral-900 text-white transition-colors duration-300 data-[state=success]:bg-[#30d158] data-[state=success]:text-neutral-950 dark:bg-white dark:text-neutral-900 dark:data-[state=success]:bg-[#30d158] dark:data-[state=success]:text-neutral-950"
      pending-label="Paying"
      success-label="Paid"
      :on-action="pay"
      :icon="h(ArrowUp)"
      :sweep="{ from: 'center', colors: GREEN, change: markPaid }"
    >
      Pay now
    </GlassActionButton>
    <p class="h-10 text-sm text-neutral-600 dark:text-neutral-400">
      <button
        v-if="paid"
        type="button"
        @click="reset"
        class="cursor-pointer underline underline-offset-4 hover:text-neutral-900 dark:hover:text-white"
      >
        Back to the order
      </button>
      <template v-else>Two tickets, Friday at 20:00</template>
    </p>
  </div>
</template>
