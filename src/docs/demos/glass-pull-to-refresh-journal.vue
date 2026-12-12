<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { Bookmark, MapPin } from '@lucide/vue'
import { GlassPullToRefresh } from 'nuxt-vue-liquid-glass'

const id = useId()
const scenes = [
  { name: 'Lake Bled', place: 'Slovenia', sky: '#407fda', glow: '#ffe9b3', hill: '#1e699a', ink: '#123160' },
  { name: 'Bryce Canyon', place: 'Utah', sky: '#df5270', glow: '#ffda8d', hill: '#c33949', ink: '#602345' },
  { name: 'Lago di Braies', place: 'Italy', sky: '#00adbf', glow: '#fff6b4', hill: '#0c8c81', ink: '#023941' },
  { name: 'Mount Rainier', place: 'Washington', sky: '#4355ac', glow: '#efa4e0', hill: '#6252a6', ink: '#261646' },
  { name: 'Kaçkar', place: 'Türkiye', sky: '#328ab4', glow: '#ffe5ac', hill: '#418276', ink: '#062f44' },
  { name: 'Lake Tekapo', place: 'New Zealand', sky: '#8058e4', glow: '#ffbab0', hill: '#6653b6', ink: '#201641' },
]
const latest = ref(2)
const saved = ref(new Set<number>())
const feed = computed(() => Array.from({ length: 3 }, (_, offset) => {
  const index = latest.value - offset
  return { ...scenes[index % scenes.length]!, index }
}))

async function loadPostcard(signal: AbortSignal) {
  // A local stand-in for an async request.
  await new Promise(resolve => setTimeout(resolve, 1250))
  if (!signal.aborted) latest.value++
}
</script>

<template>
  <GlassPullToRefresh class="@container h-[336px] w-full max-w-[400px] rounded-[28px] bg-[#062137] text-white shadow-xl shadow-sky-950/20 select-none"
    style="background-image:radial-gradient(ellipse at 88% 3%,#09aba5,transparent 42%),linear-gradient(145deg,#093352,#071730 75%)"
    aria-label="Latest postcards" :on-refresh="loadPostcard">
    <template #heading>
      <svg aria-hidden="true" class="pointer-events-none absolute top-0 right-0 -z-10 h-[120px] w-28" viewBox="0 0 112 120">
        <path v-for="n in 9" :key="n" :transform="'translate(' + (n * 9 - 20) + ')'"
          d="M60-12C56 21 7 4 12 39S73 46 64 90Q60 112 96 126" fill="none" stroke="#9efded" stroke-opacity=".27" />
      </svg>
      <h3 class="text-lg leading-6 font-semibold tracking-[-.04em] @min-[275px]:text-[22px]">Postcards</h3>
    </template>
    <div class="space-y-2 px-2 pb-2">
      <article v-for="card in feed" :key="card.index" class="relative isolate flex h-40 items-end overflow-hidden rounded-[21px] p-3 @min-[300px]:h-44 @min-[300px]:p-4"
        :style="{ backgroundColor: card.ink }">
        <svg aria-hidden="true" class="absolute inset-0 -z-10 size-full" viewBox="0 0 360 176" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient :id="id + card.index" x2="0" y2="1">
              <stop :stop-color="card.sky" />
              <stop offset=".54" :stop-color="card.glow" />
              <stop offset="1" :stop-color="card.hill" />
            </linearGradient>
          </defs>
          <path :fill="'url(#' + id + card.index + ')'" d="M0 0h360v176H0z" />
          <g :transform="card.index % 2 ? 'translate(360) scale(-1 1)' : ''">
            <circle cx="216" cy="64" r="33" fill="#fff6cf" opacity=".9" />
            <path v-if="card.index % 2" d="M0 67L70 87L91 65L104 37H137L143 64L154 66L169 88H211L231 74L240 49L245 50L252 27L263 30L266 66L336 35L360 52V104H0Z" :fill="card.hill" opacity=".8" />
            <path v-else d="M0 78Q40 72 74 48L94 60L132 36L184 79L206 66L234 77L316 32L360 62V105H0Z" :fill="card.hill" opacity=".64" />
            <path d="M0 62L78 91L112 76L153 98L206 85L235 91L326 46L360 65V108H0Z" :fill="card.hill" />
            <path d="M0 101H360V155H0Z" :fill="'url(#' + id + card.index + ')'" opacity=".87" />
            <path d="M202 106h52m-57 4h34m-11 5h48m-68 5h33m8 5h19m-61 10h40" fill="none" stroke="#fff6cf" stroke-width="2" stroke-linecap="round" opacity=".76" />
            <path d="M0 66Q54 100 121 111L95 121L153 135Q270 146 360 81V176H0Z" :fill="card.ink" />
            <g v-for="n in 21" :key="n" :transform="'translate(' + (n * 9 - 14) + ' ' + (96 + n * 2.6) + ') scale(' + (1 - n % 5 * .14) + ')'" :fill="card.ink">
              <path d="M0-31L-8-10H-5L-12 3H-6L-14 14H14L6 3H12L5-10H8Z" />
            </g>
            <path d="M126 27q5-1 9 5q3-7 9-8m11-9q3 0 5 3q3-5 6-5" fill="none" :stroke="card.ink" stroke-width="1.6" stroke-linecap="round" />
          </g>
        </svg>
        <div class="absolute inset-x-0 bottom-0 -z-10 h-[60%]"
          style="background:linear-gradient(transparent,#071024b3 63%,#04091399),radial-gradient(ellipse at left bottom,#0007,transparent 80%)" />
        <div>
          <h4 class="text-[20px] leading-tight font-semibold tracking-[-.04em] @min-[300px]:text-[26px]">{{ card.name }}</h4>
          <p class="mt-1 flex items-center gap-1 text-xs font-medium"><MapPin aria-hidden="true" :size="13" />{{ card.place }}</p>
        </div>
        <button type="button" :aria-label="'Save ' + card.name" :aria-pressed="saved.has(card.index)"
          class="absolute top-2 right-2 grid size-11 cursor-pointer place-items-center rounded-full bg-black/25 ring-1 ring-white/25 ring-inset backdrop-blur-md hover:bg-black/40"
          @click="saved.has(card.index) ? saved.delete(card.index) : saved.add(card.index)">
          <Bookmark :size="19" aria-hidden="true" :fill="saved.has(card.index) ? 'currentColor' : 'none'" />
        </button>
      </article>
    </div>
  </GlassPullToRefresh>
</template>
