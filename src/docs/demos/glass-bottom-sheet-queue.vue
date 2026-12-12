<script setup lang="ts">
import { ref } from 'vue'
import { Check, ListMusic } from '@lucide/vue'
import { GlassBottomSheet } from 'nuxt-vue-liquid-glass'

const tracks = [
  'Plume', 'Doors Open', 'Signal Hill', 'Hotel Luna', 'Blue Hour', 'Pacific Line',
  'Petals', 'Paper Kites', 'Ebb & Flow', 'Homebound', 'Aerial', 'Afterlight',
]
const heights = [0.36, 0.6, 0.94]
const height = ref(heights[1])
const selected = ref(0)
const artwork = (i: number) => ({
  background: 'repeating-radial-gradient(ellipse at 70% 95%, #ffc5c5 0% 8%, #ff6630 9% 15%, #540d2d 16% 18%)',
  filter: `hue-rotate(${i * 32}deg)`,
})
</script>

<template>
  <GlassBottomSheet title="Play next" description="Choose the next track in the queue" v-model:snap-point="height" :snap-points="heights">
    <template #trigger>
      <button class="group flex w-full max-w-[390px] cursor-pointer items-center gap-3 rounded-[26px] bg-[#24181d] p-3 text-left text-white shadow-xl sm:gap-5">
        <span aria-hidden="true" class="size-16 shrink-0 rounded-[16px] sm:size-24" :style="artwork(selected)" />
        <span class="grid min-w-0 flex-1 gap-0.5">
          <span class="text-xs font-medium text-[#ffbda9]">Up next</span>
          <strong class="truncate text-lg leading-tight tracking-tight">{{ tracks[selected] }}</strong>
          <span class="text-xs opacity-75">View queue · {{ tracks.length }}</span>
        </span>
        <span class="mr-1 grid size-10 shrink-0 place-items-center rounded-full bg-white/15 group-hover:bg-white/25">
          <ListMusic aria-hidden="true" class="size-5" />
        </span>
      </button>
    </template>
    <ol>
      <li v-for="(track, i) in tracks" :key="track">
        <button class="flex w-full cursor-pointer items-center gap-4 rounded-xl p-2 text-left hover:bg-current/5 aria-pressed:bg-current/10"
          :aria-pressed="i === selected" @click="selected = i">
          <span class="size-12 rounded-lg" :style="artwork(i)" />
          <span class="flex-1 font-medium">{{ track }}</span>
          <Check v-if="i === selected" class="mr-2 size-5" aria-hidden="true" />
        </button>
      </li>
    </ol>
    <template #footer>
      <div role="group" aria-label="Queue height" class="flex gap-1 rounded-full bg-current/8 p-1">
        <button v-for="(point, i) in heights" :key="point" :aria-pressed="height === point" @click="height = point"
          class="h-10 flex-1 cursor-pointer rounded-full text-sm font-medium aria-pressed:bg-white aria-pressed:text-neutral-900 aria-pressed:shadow-sm">
          {{ ['Small', 'Medium', 'Large'][i] }}
        </button>
      </div>
    </template>
  </GlassBottomSheet>
</template>
