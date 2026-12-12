<script setup lang="ts">
import { ref } from 'vue'
import { ArrowUpRight, Bookmark, Check, Mountain, Navigation2 } from '@lucide/vue'
import { GlassBottomSheet, GlassCard } from 'nuxt-vue-liquid-glass'

const open = ref(false)
const saved = ref(false)
const route = 'M145 200 Q131 181 146 163 T171 125 Q165 101 194 101 C235 101 188 63 238 64 S265 91 286 88 Q314 83 317 112 T348 124'
const stops = [
  ['0.0', 'Pine grove', 'Start at the footbridge by the mill.'],
  ['0.7', 'Stone steps', 'Follow the orange markers through the pines.'],
  ['1.3', 'North ridge', 'Look for the old stone wall at the crest.'],
  ['2.1', 'Gull Point', 'The lighthouse comes into view across the bay.'],
  ['3.4', 'Tidal pools', 'Take the boardwalk back along the water.'],
  ['4.2', 'Pine grove', 'Finish the loop at the footbridge.'],
]
</script>

<template>
  <div class="relative isolate flex h-[308px] w-full max-w-[500px] items-end overflow-clip rounded-[28px] p-3">
    <svg aria-hidden="true" viewBox="0 0 500 308" preserveAspectRatio="xMidYMid slice" class="absolute inset-0 -z-10 size-full">
      <rect width="500" height="308" fill="#e9efd6" />
      <path fill="#cde7b8" d="M0 0h322q-57 48-108 41c-116-14-64 63-131 78Q38 129 0 179Z" />
      <path fill="#b5dba2" d="M0 0h240c-30 44-107 4-121 59S30 78 0 117Z" />
      <g fill="none" stroke="#78a764" stroke-width=".8" opacity=".44">
        <path v-for="n in 13" :key="n" :transform="`translate(${n * 10} ${n * 11})`"
          d="M-150 92C-38 58 34 107 77 35S187 53 233-65" />
      </g>
      <path fill="#92d7eb" d="M419-8C443 56 345 33 374 102S274 107 258 175S119 199 191 324H520V-8Z" />
      <g fill="none" stroke="#4fb6dc" stroke-width="1.5">
        <path v-for="n in 5" :key="n" :transform="`translate(${n * 12} ${n * 9})`"
          d="M419-80V-8C443 56 345 33 374 102S274 107 258 175S119 199 191 324" />
      </g>
      <path stroke="#fff" stroke-width="5" fill="none" d="M-10 214C120 234 68 205 145 200S208 154 253 147S306 15 356-15" />
      <path :d="route" fill="none" stroke="#fff" stroke-width="9" />
      <path :d="route" fill="none" stroke="#ec5725" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9" />
      <circle cx="145" cy="200" r="14" fill="#167aff" opacity=".2" />
      <circle cx="145" cy="200" r="7" fill="#167aff" stroke="white" stroke-width="3" />
      <path d="M348 125Q328 103 328 92a20 20 0 0 1 40 0Q368 103 348 125" fill="#f25727" stroke="white" stroke-width="3" />
      <circle cx="348" cy="92" r="7" fill="white" />
      <text x="265" y="51" font-size="13" font-weight="600" fill="#50734a">Gull Point</text>
      <text x="307" y="200" transform="rotate(-16 307 200)" font-size="12" letter-spacing="2" font-style="italic" fill="#126388">North Bay</text>
    </svg>
    <span aria-hidden="true" class="absolute top-4 left-4 grid size-9 place-items-center rounded-full bg-white/90 text-[#254836] shadow-sm">
      <Navigation2 class="size-4 rotate-[22deg] fill-current" />
    </span>
    <div class="relative w-full">
      <GlassCard aria-hidden="true" :tint="0.77" :blur="8" class="pointer-events-none absolute! inset-0 rounded-[21px]" />
      <GlassBottomSheet v-model="open" title="Gull Point Loop" description="4.2 km · 1 h 20 min · 180 m ascent" :snap-points="[0.52, 0.9]">
        <template #trigger>
          <button class="relative flex w-full cursor-pointer items-center gap-2 rounded-[21px] p-4 text-left focus-visible:outline-2 focus-visible:outline-blue-500">
            <span class="flex-1">
              <strong class="block text-[17px] leading-tight tracking-tight">Gull Point Loop</strong>
              <span class="mt-1 flex items-center gap-1 text-xs font-medium opacity-75">
                <Mountain aria-hidden="true" class="size-4" /> 4.2 km · {{ saved ? 'Saved' : 'View trail' }}
              </span>
            </span>
            <span class="grid size-10 shrink-0 place-items-center rounded-full bg-[#204e36] text-white">
              <ArrowUpRight aria-hidden="true" class="size-5" />
            </span>
          </button>
        </template>
        <ol>
          <li v-for="[distance, name, detail] in stops" :key="distance" class="flex gap-4 border-b border-current/10 py-4 last:border-0">
            <span class="pt-0.5 font-mono text-xs whitespace-nowrap opacity-65">{{ distance }} km</span>
            <div><p class="font-semibold">{{ name }}</p><p class="mt-1 text-sm opacity-70">{{ detail }}</p></div>
          </li>
        </ol>
        <template #footer>
          <button class="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#204e36] font-semibold text-white"
            @click="saved = !saved; open = false">
            <component :is="saved ? Check : Bookmark" aria-hidden="true" class="size-4" /> {{ saved ? 'Remove from saved' : 'Save trail' }}
          </button>
        </template>
      </GlassBottomSheet>
    </div>
  </div>
</template>
