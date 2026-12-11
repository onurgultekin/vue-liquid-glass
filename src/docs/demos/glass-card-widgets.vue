<script setup lang="ts">
import { Flame, Headphones, Smartphone, Watch } from '@lucide/vue'
import { GlassCard } from 'nuxt-vue-liquid-glass'

const wallpaper = 'linear-gradient(155deg, #0a84ff 0 24%, #5e5ce6 24% 46%, #bf5af2 46% 66%, #ff375f 66% 84%, #ff9f0a 84%)'
const move = { done: 420, goal: 600 }
const devices = [
  { name: 'Phone', level: 82, icon: Smartphone },
  { name: 'Earbuds', level: 64, icon: Headphones },
  { name: 'Watch', level: 18, icon: Watch },
]
const track = { title: 'Slow Liquid', artist: 'Glasswork', played: 0.38, elapsed: '1:12', left: '-2:04' }
const progress = move.done / move.goal
const hole = 'radial-gradient(farthest-side, transparent calc(100% - 9px), #000 calc(100% - 8px))'
const ring = {
  background: `conic-gradient(#ff375f ${progress * 100}%, color-mix(in srgb, #ff375f 22%, transparent) 0)`,
  maskImage: hole,
  WebkitMaskImage: hole,
}
</script>

<template>
  <div
    class="relative flex w-full max-w-2xl justify-center overflow-hidden rounded-3xl px-3 py-10 sm:px-5 sm:py-16"
    :style="{ background: wallpaper }"
  >
    <div aria-hidden="true" class="absolute inset-0">
      <span class="absolute -top-10 left-[8%] size-40 rounded-full bg-[#ffd60a]" />
      <span class="absolute top-[38%] right-[6%] size-56 rounded-full bg-[#30d158]" />
      <span class="absolute -bottom-16 left-[22%] size-48 rounded-full bg-white" />
    </div>

    <div class="relative grid w-full max-w-[316px] grid-cols-2 gap-3 sm:max-w-[372px] sm:gap-5">
      <GlassCard class="flex aspect-square flex-col justify-between p-3 sm:p-4">
        <span class="relative w-12 sm:w-[72px]">
          <span role="img" :aria-label="Math.round(progress * 100) + '%'" class="block aspect-square rounded-full" :style="ring" />
          <Flame class="absolute inset-0 m-auto size-4 fill-current text-[#ff375f] sm:size-5" />
        </span>
        <div>
          <p class="text-[20px] leading-none font-semibold tracking-[-0.03em] tabular-nums sm:text-[26px]">
            {{ move.done }}
            <span class="opacity-50">/{{ move.goal }}</span>
          </p>
          <p class="mt-1 text-[10px] font-semibold tracking-wide whitespace-nowrap text-[#ff375f] uppercase sm:text-[11px]">
            Move · kcal
          </p>
        </div>
      </GlassCard>

      <GlassCard class="flex aspect-square flex-col justify-between p-3 sm:p-4">
        <div v-for="{ name, level, icon } in devices" :key="name">
          <p class="flex items-center gap-1 text-[11px] leading-none font-semibold sm:gap-1.5 sm:text-[12px]">
            <component :is="icon" class="size-3.5 shrink-0" />
            <span class="flex-1">{{ name }}</span>
            <span class="tabular-nums opacity-60">{{ level }}%</span>
          </p>
          <span class="mt-1.5 block h-1 overflow-hidden rounded-full bg-current/15">
            <span class="block h-full rounded-full" :style="{ width: level + '%', background: level > 20 ? '#30d158' : '#ff375f' }" />
          </span>
        </div>
      </GlassCard>

      <GlassCard class="col-span-2 flex items-center gap-3.5 p-3.5 sm:gap-5 sm:p-5">
        <span
          aria-hidden="true"
          class="size-[72px] shrink-0 rounded-2xl sm:size-[104px]"
          :style="{
            background: 'radial-gradient(circle at 30% 30%, #ffd60a 0 22%, transparent 23%), linear-gradient(135deg, #ff375f, #5e5ce6)',
          }"
        />
        <div class="min-w-0 flex-1">
          <p class="text-[11px] font-semibold tracking-wide uppercase opacity-60">Now playing</p>
          <p class="mt-1 truncate text-[17px] leading-tight font-semibold tracking-[-0.01em]">{{ track.title }}</p>
          <p class="truncate text-[13px] font-medium opacity-60">{{ track.artist }}</p>
          <span class="mt-3 block h-1 overflow-hidden rounded-full bg-current/15">
            <span class="block h-full rounded-full bg-current" :style="{ width: track.played * 100 + '%' }" />
          </span>
          <p class="mt-1.5 flex justify-between text-[11px] font-medium tabular-nums opacity-60">
            <span>{{ track.elapsed }}</span>
            <span>{{ track.left }}</span>
          </p>
        </div>
      </GlassCard>
    </div>
  </div>
</template>
