<script setup lang="ts">
import { ref } from 'vue'
import { Minus, Plus } from '@lucide/vue'
import { GlassMagnifier } from 'nuxt-vue-liquid-glass'

const zoom = ref(2)
const routes = [
  { name: 'Loop', color: '#ee493f', d: 'M-8 104H94Q100 104 106 110L148 152Q154 158 160 158H370Q376 158 382 164L424 206Q430 212 436 212H566' },
  { name: 'Bay', color: '#1863d6', d: 'M111 314V264Q111 258 117 252L154 215Q160 209 166 209H221Q229 209 235 203L341 97Q347 91 355 91H430Q437 91 443 85L534 -6' },
  { name: 'Park', color: '#009b76', d: 'M175 -4V69Q175 75 181 81L258 158V251Q258 258 264 264L317 317' },
  { name: 'Pier', color: '#ef9416', d: 'M334 -4V48Q334 55 328 61L281 108Q275 114 267 114H73Q65 114 59 120L-8 187' },
]
const stops = [
  [36,104,'Hill',0,-10], [98,104,'Mint',0,-11], [176,158,'Park',0,17], [222,158,'Zoo',0,-10],
  [328,158,'Orchard',0,17], [374,158,'Jetty',15,-6], [432,212,'Docks',0,17], [513,212,'Bay',0,17],
  [111,277,'Bluff',22,3], [162,209,'Port',0,17], [228,209,'Arcade',-13,17], [314,124,'Silk',17,4],
  [367,91,'Bell',0,-10], [432,91,'Cliff',12,17], [478,50,'Fort',17,5],
  [175,32,'Grove',-23,4], [175,74,'Springs',26,-4], [258,223,'Pines',22,4], [258,258,'Arts',-17,4],
  [334,46,'Cove',21,3], [290,99,'Gate',-16,-5], [136,114,'Baths',0,17], [56,123,'Elm',13,12],
] as const
</script>

<template>
  <div class="@container w-full max-w-[530px] overflow-hidden rounded-[23px] bg-[#fffef8] text-[#1b2735] shadow-lg shadow-slate-950/15">
    <header class="flex items-center justify-between gap-1 px-2 py-2 @min-[320px]:px-5">
      <div class="flex items-center gap-2">
        <svg viewBox="0 0 28 28" aria-hidden="true" class="size-5 @min-[320px]:size-6">
          <circle cx="14" cy="14" r="14" fill="#ee493f" />
          <path d="M6 19L10 9L14 17L18 9L22 19" stroke="white" fill="none" stroke-width="3" />
        </svg>
        <strong class="text-[13px] whitespace-nowrap tracking-tight @min-[320px]:text-base">Nori Bay<span class="hidden @min-[320px]:inline"> Metro</span></strong>
      </div>
      <div class="flex items-center rounded-full bg-[#f1f0e8] text-xs font-semibold tabular-nums">
        <button type="button" class="grid size-8 place-items-center rounded-full hover:bg-black/5 disabled:opacity-30" aria-label="Zoom out" :disabled="zoom <= 1.5" @click="zoom -= .5"><Minus :size="14" /></button>
        <output class="min-w-7 text-center">{{ zoom }}×</output>
        <button type="button" class="grid size-8 place-items-center rounded-full hover:bg-black/5 disabled:opacity-30" aria-label="Zoom in" :disabled="zoom >= 4" @click="zoom += .5"><Plus :size="14" /></button>
      </div>
    </header>
    <GlassMagnifier :size="138" :zoom="zoom" :rest="{ x: .5, y: .51 }" aria-label="Inspect Nori Bay metro map"
      class="cursor-crosshair overflow-hidden bg-[#f3f1e8] focus-visible:-outline-offset-4!">
      <svg viewBox="0 0 560 310" preserveAspectRatio="xMidYMid slice" class="block aspect-[56/31] min-h-50 w-full"
        role="img" aria-label="Loop, Bay and Park lines meet at Central. Change at Garden for the Pier line." font-family="Arial, sans-serif">
        <rect width="560" height="310" fill="#f3f1e8" />
        <g stroke="#e3e1d5" stroke-width="12" stroke-dasharray="18 3">
          <path v-for="row in 21" :key="row" :d="`M${row%3*7-16} ${row*16-12}H560`" />
        </g>
        <path d="M86 0L43 58H0V0ZM130 130L185 130L202 148V191H146L130 175ZM263 169H313V209L286 236H263ZM492 220H560V279H536L492 235ZM213 0H289V67H223L213 57Z" fill="#c1dfab" />
        <g stroke="#fffdf6" fill="none" stroke-width="6">
          <path d="M-4 44H87L212 169H327L435 277H565M52 310L362 0M140 0V80L344 284H449L564 169M258 0V310M42 0V310M375 0V310" />
          <path d="M-5 229H129L190 168V75L264 0M336 310V180L523 0M0 78H191L241 128H490L560 78" />
        </g>
        <path fill="#9ed9e6" d="M350 -5L387 39L445 12L467 31L413 72L346 72L296 124L326 149L365 111L410 111L498 28L560 52V207L489 181L468 201L454 189L475 166L451 142L433 160L413 140L384 140L360 164L423 222L395 249L291 145L223 217L175 217L68 310H0V262L71 208H111L286 107L324 69L338 44L327 0Z" />
        <path fill="#f5f2e6" d="M355 83L399 83L410 100L369 100ZM477 103L516 66L537 86L501 121Z" />
        <path stroke="#6598b7" stroke-width="1.5" stroke-dasharray="4 4" fill="none" d="M13 288L147 199L281 130L345 82L423 82L456 120L560 129" />
        <g v-for="p in [[75,257],[26,273],[198,182],[515,151],[543,81],[422,103]]" :key="p[0]" :transform="`translate(${p[0]} ${p[1]})`">
          <path d="M-5 1H6L3 4H-3ZM-4 0L0 -7V0ZM1 -5L4 0H1Z" fill="#fff" stroke="#437597" stroke-width=".5" />
        </g>
        <text x="452" y="133" font-size="8" fill="#427790" letter-spacing="3">NORI BAY</text>
        <g v-for="line in routes" :key="line.name" fill="none" stroke-linecap="round">
          <path :d="line.d" stroke="#fffdf5" stroke-width="9" />
          <path :d="line.d" :stroke="line.color" stroke-width="5" />
        </g>
        <g v-for="[x,y,name,dx,dy] in stops" :key="name" :transform="`translate(${x} ${y})`">
          <circle r="3" fill="white" stroke="#253041" stroke-width="1.5" />
          <text :x="dx" :y="dy" text-anchor="middle" font-size="9" fill="#142339" font-weight="600">{{ name }}</text>
        </g>
        <g fill="white" stroke="#152538" stroke-width="2.5">
          <circle cx="214" cy="114" r="5" /><rect x="252" y="152" width="34" height="12" rx="6" />
        </g>
        <g font-weight="700" fill="#132437" font-size="10">
          <text x="216" y="104">Garden</text>
          <text x="254" y="147">Central</text>
          <path d="M261 156L264 159L261 162M277 156L274 159L277 162M264 159H274" fill="none" stroke="#152538" stroke-width="1.35" />
        </g>
        <g transform="translate(30 31)" fill="#1b2735" text-anchor="middle">
          <circle r="17" fill="#fffcf2" stroke="#1b2735" />
          <text y="-5" font-weight="700" font-size="7">N</text>
          <path d="M0 -2L5 11L0 7L-5 11Z" />
        </g>
      </svg>
    </GlassMagnifier>
    <footer class="flex items-center justify-between gap-2 px-3 py-3 text-[10px] font-semibold @min-[320px]:px-5 @min-[320px]:text-xs">
      <span v-for="line in routes" :key="line.name" class="flex items-center gap-1">
        <span class="size-2 rounded-full @min-[320px]:size-2.5" :style="{ background: line.color }" />{{ line.name }}
      </span>
      <span class="hidden font-normal text-slate-500 @min-[390px]:inline">Move or use arrow keys</span>
    </footer>
  </div>
</template>
