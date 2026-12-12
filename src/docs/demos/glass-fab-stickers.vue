<script setup lang="ts">
import { h, ref } from 'vue'
import { Flower, Heart, Star, Undo2 } from '@lucide/vue'
import { GlassFAB } from 'nuxt-vue-liquid-glass'

const actions = [
  { value: 'heart', label: 'Heart', icon: h(Heart) },
  { value: 'daisy', label: 'Daisy', icon: h(Flower) },
  { value: 'star', label: 'Star', icon: h(Star) },
]
const stickers = ref(['daisy', 'heart', 'star'])
const open = ref(false)
const places = [
  { left: 30, top: 42, size: 45, angle: -14 }, { left: 60, top: 59, size: 34, angle: 16 },
  { left: 66, top: 26, size: 24, angle: 12 }, { left: 31, top: 73, size: 27, angle: -19 },
  { left: 49, top: 31, size: 24, angle: 26 }, { left: 47, top: 55, size: 20, angle: -8 },
]
</script>

<template>
  <div :data-open="open" class="board relative isolate h-[292px] w-full max-w-[430px] rounded-[28px] bg-[#d6ceff] text-[#352767] dark:bg-[#3e317d] dark:text-white">
    <p class="absolute top-4 left-5 font-semibold tracking-tight">Sticker board</p>
    <button type="button" aria-label="Undo sticker" :disabled="!stickers.length" @click="stickers.pop()"
      class="absolute top-2.5 right-4 grid size-9 cursor-pointer place-items-center rounded-full bg-current/8 hover:bg-current/15 disabled:opacity-40">
      <Undo2 aria-hidden="true" class="size-4" />
    </button>
    <svg v-for="({ left, top, size, angle }, i) in places.slice(0, stickers.length)" :key="i"
      aria-hidden="true" viewBox="-55 -55 110 110" class="sticker pointer-events-none absolute max-w-[166px]"
      :style="{ '--x': left + '%', '--y': top + '%', width: size + '%', rotate: angle + 'deg' }">
      <g v-if="stickers[i] === 'daisy'">
        <g v-for="color in ['white', '#ff6b31']" :key="color" :fill="color">
          <ellipse v-for="n in 8" :key="n" cy="-29" rx="12" ry="19" :transform="'rotate(' + n * 45 + ')'"
            :stroke="color" :stroke-width="color === 'white' ? 8 : 0" />
        </g>
        <circle r="24" fill="#ffdf46" />
      </g>
      <path v-else-if="stickers[i] === 'heart'" fill="#ff5382" stroke="white" stroke-width="8"
        d="M0 44C-6 43-49 19-49-13C-49-47-13-48 0-29C13-48 49-47 49-13C49 19 6 43 0 44Z" />
      <path v-else fill="#4682ff" stroke="white" stroke-width="8" stroke-linejoin="round"
        d="M-8-40Q0-55 8-40L18-21L40-18Q56-16 44-4L28 11L31 33Q33 49 18 41L0 31L-18 41Q-33 49-31 33L-28 11L-44-4Q-56-16-40-18L-18-21Z" />
      <g fill="#191931">
        <ellipse v-for="x in [-7, 7]" :key="x" :cx="x" cy="-5" rx="2.6" ry="5.4" />
        <path d="M-11 5Q0 19 11 5" stroke="#191931" fill="none" stroke-width="3.2" stroke-linecap="round" />
      </g>
    </svg>
    <p role="status" class="absolute bottom-5 left-5 text-xs font-medium tabular-nums">
      {{ stickers.length }} / {{ places.length }} stickers
    </p>
    <GlassFAB v-model="open" aria-label="Add sticker" :actions="actions" :disabled="stickers.length === places.length"
      class="absolute right-4 bottom-4" @select="stickers.push($event)" />
  </div>
</template>

<style scoped>
.board { container-type: inline-size; background-image: radial-gradient(#7562c65c 1.25px, transparent 1.25px); background-size: 15px 15px }
.sticker { left: var(--x); top: var(--y); translate: -50% -50%; filter: drop-shadow(0 3px 2px #33206c35) }
.board[data-open=true] .sticker { left: calc(var(--x) * .82); scale: .88 }
@container (width < 350px) {
  .board[data-open=true] .sticker { left: 22%; scale: .72 }
  .board[data-open=true] .sticker:first-of-type { top: 48% }
  .board[data-open=true] .sticker:nth-of-type(2) { top: 71% }
}
@media (prefers-reduced-motion: no-preference) {
  .sticker { animation: stick .35s cubic-bezier(.2,.95,.35,1.4); transition: left .3s, top .3s, scale .3s }
  @keyframes stick { from { scale: .75; opacity: 0 } }
}
</style>
