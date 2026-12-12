<script setup lang="ts">
import { ref } from 'vue'
import { GlassMagnifier } from 'nuxt-vue-liquid-glass'

const labels = ref(true)
const stars = [[115,94,'Kite'],[187,60,'Mira'],[237,125,'Delta'],[315,92,'Lumen'],[369,153,'Pearl'],[285,201,'Vale'],[185,185,'Aria']] as const
</script>

<template>
  <div class="w-full max-w-[460px] overflow-hidden rounded-3xl bg-[#0e142c] text-white shadow-xl">
    <GlassMagnifier :size="122" :zoom="3" aria-label="Explore the night sky" class="cursor-zoom-in overflow-hidden">
      <svg class="block aspect-[5/3] min-h-48 w-full" viewBox="0 0 480 288" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustrated constellation of the seven lanterns">
        <rect width="480" height="288" fill="#101836" />
        <g v-for="i in 32" :key="i" :opacity=".035">
          <ellipse cx="212" cy="146" :rx="294 - 4*i" :ry="140 - 4*i" fill="#7464ea" transform="rotate(-32 212 146)" />
          <circle cx="309" cy="102" :r="118 - 3*i" fill="#2caaef" />
        </g>
        <g stroke="#aebff2" fill="none" stroke-width=".45">
          <circle v-for="i in 7" :key="i" cx="240" cy="144" :r="32*i" opacity=".35" />
          <path v-for="i in 12" :key="i" d="M240 -112V400" :transform="`rotate(${15*i} 240 144)`" opacity=".25" />
        </g>
        <circle v-for="i in 310" :key="i" :cx="(240 + 240*Math.sin(i*163)).toFixed(2)" :cy="(144 + 144*Math.sin(i*i)).toFixed(2)" :r=".3 + (i%11)/15"
          :opacity=".35 + i%5/8" :fill="i%5 ? '#fff' : '#fcd89c'" />
        <path d="M115 94L187 60L237 125L315 92L369 153L285 201L237 125L185 185" stroke="#c6eaff" stroke-width=".9" fill="none" />
        <g v-for="[x,y,name] in stars" :key="name" :transform="`translate(${x} ${y})`" fill="#f6e4c0">
          <circle r="8" opacity=".16" /><circle r="5" opacity=".3" />
          <path d="M0 9L1.5 1.5L7 0L1.5 -1.5L0 -9L-1.5 -1.5L-7 0L-1.5 1.5Z" fill="white" />
          <text v-if="labels" y="-12" font-size="9" text-anchor="middle" font-family="Georgia, serif" font-style="italic">{{ name }}</text>
        </g>
      </svg>
    </GlassMagnifier>
    <div class="flex items-center justify-between gap-2 px-4 py-3">
      <div>
        <p class="font-serif text-base">Seven Lanterns</p>
        <p class="mt-0.5 text-[10px] text-indigo-200">Touch to explore · 3×</p>
      </div>
      <button type="button" :aria-pressed="labels" class="rounded-full border border-white/30 px-3 py-2 text-xs aria-pressed:bg-white aria-pressed:text-indigo-950" @click="labels = !labels">Labels</button>
    </div>
  </div>
</template>
