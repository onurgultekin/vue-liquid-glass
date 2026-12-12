<script setup lang="ts">
import { ref } from 'vue'
import { Footprints, Minus, Plus } from '@lucide/vue'
import { GlassProgress } from 'nuxt-vue-liquid-glass'

const minutes = ref(32)
const goal = 45
</script>

<template>
  <div class="flex w-full max-w-[380px] flex-wrap items-center justify-center gap-5 rounded-[28px] bg-white p-5 shadow-lg shadow-black/5 dark:bg-[#26262c]">
    <GlassProgress variant="ring" label="Walking goal" :value="minutes" :max="goal" :size="148" color="#ff347d" end-color="#ff9834"
      :value-text="`${minutes} of ${goal} minutes`">
      <template #default="{ max }">
        <Footprints aria-hidden="true" class="mx-auto mb-1 size-5 text-[#e53b63] dark:text-[#ff758f]" />
        <span class="block text-[26px] leading-none font-semibold tracking-tight">{{ minutes }}</span>
        <span class="mt-0.5 block text-[11px] font-medium opacity-70">of {{ max }} min</span>
      </template>
    </GlassProgress>
    <div class="text-center">
      <p class="text-[18px] font-semibold tracking-tight">Daily walk</p>
      <p class="mt-0.5 text-sm opacity-70">{{ minutes >= goal ? 'Goal reached' : goal - minutes + ' min to go' }}</p>
      <div class="mt-3 flex justify-center gap-2">
        <button v-for="step in [-5, 5]" :key="step" type="button" :disabled="step < 0 ? minutes === 0 : minutes >= goal"
          :aria-label="step > 0 ? 'Add five minutes' : 'Remove five minutes'"
          class="flex h-10 cursor-pointer items-center gap-1 rounded-full bg-current/8 px-3 text-sm font-semibold hover:bg-current/14 disabled:cursor-default disabled:opacity-30"
          @click="minutes = Math.max(0, minutes + step)">
          <component :is="step > 0 ? Plus : Minus" aria-hidden="true" class="size-3.5" />5
        </button>
      </div>
    </div>
  </div>
</template>
