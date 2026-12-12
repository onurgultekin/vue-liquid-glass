<script setup lang="ts">
import { ref } from 'vue'
import { TrainFront } from '@lucide/vue'
import { GlassPullToRefresh } from 'nuxt-vue-liquid-glass'

const paused = ref(false)
const minute = ref(0)
const routes = [
  { line: '1', name: 'South Ferry', wait: 4, color: '#d32c3e' },
  { line: 'A', name: 'Inwood', wait: 7, color: '#005ac8' },
  { line: 'Q', name: 'Coney Island', wait: 12, color: '#ffc627' },
]

async function updateTimes() {
  await new Promise(resolve => setTimeout(resolve, 800))
  minute.value++
}
</script>

<template>
  <div class="w-full max-w-[348px] overflow-hidden rounded-[24px] bg-[#18191d] text-white shadow-xl shadow-black/15">
    <GlassPullToRefresh :on-refresh="updateTimes" :threshold="52" :disabled="paused"
      :labels="{ idle: 'Pull for times', disabled: 'Times paused' }" aria-label="Next trains" class="bg-[#282a30]">
      <template #heading>
        <h3 class="flex items-center gap-1 text-base font-semibold tracking-tight">
          <TrainFront aria-hidden="true" :size="17" /> Subway
        </h3>
      </template>
      <ul class="divide-y divide-white/10 border-t border-white/10 bg-[#18191d] px-3">
        <li v-for="route in routes" :key="route.line" class="flex h-[50px] items-center gap-2 text-[13px] font-medium">
          <span class="grid size-6 shrink-0 place-items-center rounded-full font-bold"
            :class="route.line === 'Q' && 'text-black'" :style="{ backgroundColor: route.color }">{{ route.line }}</span>
          <span class="min-w-0 flex-1 truncate">{{ route.name }}</span>
          <span class="shrink-0 font-mono text-xs text-[#9cf8b6]">{{ 1 + (route.wait - 1 - minute % 12 + 12) % 12 }} min</span>
        </li>
      </ul>
    </GlassPullToRefresh>
    <label class="flex min-h-12 cursor-pointer items-center justify-between gap-2 bg-white/5 px-3 text-xs font-medium">
      Pause updates
      <input v-model="paused" type="checkbox" class="size-5 accent-[#9cf8b6]" />
    </label>
  </div>
</template>
