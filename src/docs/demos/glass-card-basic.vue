<script setup lang="ts">
import { onMounted, ref, type CSSProperties } from 'vue'
import { Cloud, Navigation } from '@lucide/vue'
import { GlassCard } from 'nuxt-vue-liquid-glass'

const colours = ['#0a84ff', '#ff6b3d', '#30d158', '#ff375f', '#ffd60a', '#bf5af2']
const FADE = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 1" preserveAspectRatio="none"><linearGradient id="f"><stop offset="0" stop-opacity="0"/><stop offset=".1"/><stop offset=".9"/><stop offset="1" stop-opacity="0"/></linearGradient><rect width="100" height="1" fill="url(#f)"/></svg>',
)}")`
const fade: CSSProperties = {
  maskImage: FADE,
  WebkitMaskImage: FADE,
  maskSize: '100% 100%',
  WebkitMaskSize: '100% 100%',
  maskRepeat: 'no-repeat',
  WebkitMaskRepeat: 'no-repeat',
}

const rows = [
  { shift: 0, seconds: 40, reverse: false },
  { shift: 3, seconds: 48, reverse: true },
]
const today = ref<Date>()
onMounted(() => {
  today.value = new Date()
})
const events = [
  { title: 'Design review', note: '10:00 · Studio', colour: '#0a84ff' },
  { title: 'Team standup', note: '14:30 · Room 4', colour: '#ff6b3d' },
]
</script>

<template>
  <div data-bleed class="@container relative flex w-full items-center justify-center gap-5 py-14">
    <div aria-hidden="true" class="absolute inset-0 flex flex-col justify-center gap-3 overflow-hidden" :style="fade">
      <div
        v-for="row in rows"
        :key="row.shift"
        data-glass-marquee
        class="flex w-max"
        :style="{ '--glass-marquee-duration': row.seconds + 's', animationDirection: row.reverse ? 'reverse' : undefined }"
      >
        <div v-for="half in 2" :key="half" class="flex gap-3 pr-3">
          <span
            v-for="(_, i) in colours.length * 2"
            :key="i"
            class="h-12 w-24 shrink-0 rounded-full"
            :style="{ background: colours[(i + row.shift) % colours.length] }"
          />
        </div>
      </div>
    </div>

    <GlassCard live class="flex size-44 flex-col justify-between p-4">
      <div>
        <p class="flex items-center gap-1 text-[13px] font-semibold">
          Istanbul
          <Navigation class="size-2.5 fill-current" />
        </p>
        <p class="mt-0.5 text-[44px] leading-none font-light tracking-[-0.04em]">16°</p>
      </div>
      <div class="text-[12px] leading-snug font-semibold">
        <Cloud class="mb-1 size-4 fill-current" />
        <p>Cloudy</p>
        <p class="opacity-60">H:19° L:15°</p>
      </div>
    </GlassCard>

    <GlassCard live class="hidden h-44 w-64 flex-col justify-between p-5 @min-[452px]:flex">
      <div class="flex items-baseline justify-between">
        <p class="text-[14px] font-semibold">{{ today ? today.toLocaleDateString(undefined, { weekday: 'long' }) : 'Today' }}</p>
        <p class="text-[34px] leading-none font-semibold tracking-[-0.05em] tabular-nums">{{ today?.getDate() }}</p>
      </div>
      <ul class="flex flex-col gap-2">
        <li v-for="e in events" :key="e.title" class="flex items-stretch gap-2.5">
          <span class="w-1 shrink-0 rounded-full" :style="{ background: e.colour }" />
          <span>
            <span class="block text-[13px] leading-tight font-semibold">{{ e.title }}</span>
            <span class="block text-[11px] font-medium opacity-60">{{ e.note }}</span>
          </span>
        </li>
      </ul>
    </GlassCard>
  </div>
</template>
