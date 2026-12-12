<script setup lang="ts">
import { ref } from 'vue'
import { Palette, RotateCw, X } from '@lucide/vue'
import { GlassFAB } from 'nuxt-vue-liquid-glass'

const actions = [
  { value: 'rotate', label: 'Rotate print' },
  { value: 'colour', label: 'Change ink' },
]
const inks = ['#ff5a38', '#508cff', '#b785ff', '#50ddae']
const ink = ref(0)
const angle = ref(0)
function edit(action: string) {
  if (action === 'rotate') angle.value = (angle.value + 90) % 360
  else ink.value = (ink.value + 1) % inks.length
}
</script>

<template>
  <div class="relative isolate flex h-[280px] w-full max-w-[348px] flex-col justify-between overflow-hidden rounded-[26px] bg-[#151619] p-5 text-white">
    <svg aria-hidden="true" class="absolute top-[47%] left-1/2 -z-10 size-[220px] -translate-1/2" viewBox="0 0 240 240">
      <g :transform="'rotate(' + angle + ' 120 120)'">
        <circle cx="168" cy="65" r="35" fill="#fff4d8" />
        <g fill="none" :stroke="inks[ink]" stroke-width="2.2">
          <ellipse v-for="n in 24" :key="n" cx="111" cy="129" rx="45" ry="98" :transform="'rotate(' + n * 6 + ' 111 129)'" />
        </g>
      </g>
    </svg>
    <div class="flex flex-wrap items-center justify-between gap-1">
      <p class="text-sm font-semibold tracking-tight">Orbit No. 4</p>
      <p role="status" class="font-mono text-[10px]">{{ angle }}° · {{ inks[ink] }}</p>
    </div>
    <GlassFAB aria-label="Edit print" :actions="actions" direction="left" compact default-open
      material="tinted" class="absolute right-4 bottom-4 [--glass-fab-color:#524cd4]" @select="edit">
      <template #trigger="{ open }"><X v-if="open" /><Palette v-else /></template>
      <template #icon="{ action }"><RotateCw v-if="action.value === 'rotate'" /><Palette v-else /></template>
    </GlassFAB>
  </div>
</template>
