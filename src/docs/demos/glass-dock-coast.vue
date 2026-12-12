<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { Anchor, Mountain, Sailboat, Waves } from '@lucide/vue'
import { GlassDock } from 'nuxt-vue-liquid-glass'

const stops = [
  { value: 'harbour', label: 'Harbour', icon: h(Anchor), name: 'Kaş', time: '19:24', sky: '#934b83', glow: '#ff875c', sea: '#306ba9' },
  { value: 'island', label: 'Island', icon: h(Sailboat), name: 'Kekova', time: '16:45', sky: '#194790', glow: '#58cde8', sea: '#008798' },
  { value: 'bay', label: 'Bay', icon: h(Waves), name: 'Kaputaş', time: '18:02', sky: '#444497', glow: '#eb92a6', sea: '#3f75c8' },
  { value: 'ridge', label: 'Ridge', icon: h(Mountain), name: 'Babadağ', time: '20:28', sky: '#15194e', glow: '#9063bd', sea: '#453a82' },
]
const current = ref('harbour')
const stop = computed(() => stops.find(item => item.value === current.value)!)
</script>

<template>
  <div class="coast relative isolate flex w-full max-w-[500px] items-end justify-center overflow-hidden rounded-[28px] px-3 pb-6"
    :style="{ background: 'linear-gradient(' + stop.sky + ', ' + stop.glow + ' 35%, #ffca81 54%, ' + stop.sea + ' 54%, #15234d)' }">
    <div class="absolute top-[9%] left-[8%] text-white" aria-live="polite">
      <p class="text-[11px] font-semibold tracking-[.17em]">TÜRKİYE &nbsp;·&nbsp; {{ stop.time }}</p>
      <p class="mt-1 text-[clamp(30px,10cqw,46px)] leading-none font-semibold tracking-[-.055em]">{{ stop.name }}</p>
    </div>
    <div aria-hidden="true" class="sun absolute top-[22%] right-[15%] aspect-square h-[23%] rounded-full bg-[#fff6bb]" />
    <svg aria-hidden="true" viewBox="0 0 500 300" preserveAspectRatio="none" class="absolute inset-0 size-full">
      <path d="M0 159l144-25 38 6 24-4 43 17 57-9 21 7 76-32 97-16v59H0" fill="#9b4464" opacity=".55" />
      <path d="M500 96l-27 2-23 13-20 3-8 10-12 7-32 6-28 17-30 4-18 5h198" fill="#553b73" />
      <path d="M0 100l36 12 20 2 33 15 13 12 37 4 14 13 42 4 4 6H0" fill="#403366" />
      <path d="M0 117l43 17 7 13 11 3 4 16 51 1 17 7-133 7M500 112l-34 14-9 19-28 8-4 10-29 5-5 4h109" fill="#222657" />
      <path d="M276 88q8-2 12 6 0-10 10-12m-39 21q5-2 9 3 2-6 8-7m18-30q6-3 13 3 3-9 11-9"
        fill="none" stroke="#242552" stroke-linecap="round" stroke-width="2.2" />
    </svg>
    <div aria-hidden="true" class="reflection absolute top-[54%] left-[49%] h-1/2 w-[47%]" />
    <svg aria-hidden="true" viewBox="0 0 500 300" preserveAspectRatio="none" class="absolute inset-0 size-full">
      <path d="M216 183l26-1 11-29v30l-37 1m41-47v46h26zM215 186h71l-8 6h-56z" fill="#fff9e0" />
    </svg>
    <GlassDock v-model="current" :items="stops" aria-label="Coastal destinations" live backdrop=".coast" />
  </div>
</template>

<style scoped>
.coast { container-type: inline-size; height: clamp(264px, 65vw, 312px) }
.sun { box-shadow: 0 0 32px 9px #ffda8c99 }
.reflection {
  background: radial-gradient(ellipse at 50% 0, #fff7c0 2%, #ffad65 23%, #ea638a88 45%, transparent 70%);
  mask-image: repeating-linear-gradient(to bottom, black 0 2px, #0009 2px 5px, transparent 5px 8px);
}
@media (prefers-reduced-motion: no-preference) {
  .reflection { animation: tide 7s ease-in-out infinite alternate }
  @keyframes tide { from { transform: translateX(8%) } to { transform: translateX(-30%) } }
}
</style>
