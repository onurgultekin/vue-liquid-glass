<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useId } from 'vue'
import { Check, CloudDownload, Pause, Play, RotateCcw } from '@lucide/vue'
import { GlassProgress } from 'nuxt-vue-liquid-glass'

const silk = useId()
const total = 200
const received = ref(126)
const running = ref(false)
const complete = computed(() => received.value >= total)
let timer: number | undefined

function pause() {
  window.clearInterval(timer)
  running.value = false
}
function toggle() {
  if (running.value) return pause()
  if (complete.value) received.value = 0
  running.value = true
  timer = window.setInterval(() => {
    received.value += 2
    if (complete.value) pause()
  }, 120)
}
onBeforeUnmount(pause)
</script>

<template>
  <div class="@container w-full max-w-[386px] overflow-hidden rounded-[26px] bg-[#131833] text-white shadow-xl shadow-indigo-950/15">
    <div class="relative h-[124px]" style="background:radial-gradient(ellipse 90% 145% at 75% -20%,#41e0ff,#3b4df7 46%,#30206d 82%,#131833)">
      <svg aria-hidden="true" viewBox="0 0 390 124" preserveAspectRatio="xMidYMid slice" class="size-full">
        <defs>
          <linearGradient :id="silk" x1="0%" x2="100%" y1="80%" y2="15%">
            <stop stop-color="#561fee" />
            <stop offset=".23" stop-color="#e184ff" />
            <stop offset=".46" stop-color="#5937ff" />
            <stop offset=".68" stop-color="#44dfff" />
            <stop offset=".9" stop-color="#516dff" />
            <stop offset="1" stop-color="#68faff" />
          </linearGradient>
        </defs>
        <path :fill="`url(#${silk})`" d="M-5 12C148-72 133 149 292 28Q362-25 400 6V130H-5Z" />
        <path fill="#241055" opacity=".6" d="M-5 30C141-64 161 185 343 4L400-10V130H-5Z" />
        <path :fill="`url(#${silk})`" d="M-5 113C103 84 107 2 201 39S332 90 400 41V130H-5Z" />
        <path fill="#2f249e" opacity=".6" d="M-5 65C110 159 146-18 232 53S342 77 400 60V130H-5Z" />
        <path fill="#131833" d="M-5 95C142 173 235 30 400 73V130H-5Z" />
        <path v-for="i in 15" :key="i" fill="none" stroke="#effaff" stroke-width=".65" :opacity=".75 - i * .043"
          :d="`M-5 ${113-i*3} C103 ${84+i*5} 107 ${2+i} 201 ${39+i*3} S332 ${90-i*3} 400 ${41+i*3}`" />
      </svg>
    </div>
    <div class="px-3 pb-4 @min-[240px]:px-5 @min-[240px]:pb-5">
      <div class="mb-4 flex items-center gap-2">
        <div class="min-w-0 flex-1">
          <p class="flex items-center gap-2 text-[17px] font-semibold tracking-tight">
            <component :is="complete ? Check : CloudDownload" aria-hidden="true" class="hidden size-5 shrink-0 text-[#9ccaff] @min-[240px]:block" />
            Waves.zip
          </p>
          <p class="mt-1 text-xs font-medium text-[#c4c8df] tabular-nums">
            {{ complete ? 'Saved' : received + ' of ' + total + ' MB' }}
          </p>
        </div>
        <button type="button" aria-label="Reset download" class="grid size-10 cursor-pointer place-items-center rounded-full bg-white/10 hover:bg-white/20"
          @click="pause(); received = 0">
          <RotateCcw aria-hidden="true" class="size-4" />
        </button>
        <button type="button" :aria-label="running ? 'Pause download' : complete ? 'Download again' : 'Resume download'"
          class="grid size-10 cursor-pointer place-items-center rounded-full bg-white text-[#141938] hover:bg-indigo-100" @click="toggle">
          <component :is="running ? Pause : Play" aria-hidden="true" class="size-4 fill-current" />
        </button>
      </div>
      <GlassProgress label="Waves.zip download" :value="received" :max="total" :size="22"
        :value-text="`${received} of ${total} MB`" color="#7772ff" end-color="#50ebff" show-value />
    </div>
  </div>
</template>
