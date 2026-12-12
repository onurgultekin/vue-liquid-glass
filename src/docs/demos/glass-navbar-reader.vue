<script setup lang="ts">
import { ref } from 'vue'
import { ArrowUp, BookOpen, Type } from '@lucide/vue'
import { GlassNavbar } from 'nuxt-vue-liquid-glass'

const reader = ref<HTMLElement>()
const large = ref(false)
</script>

<template>
  <div ref="reader" tabindex="0" role="region" aria-label="Field notes" data-reader
    class="@container isolate h-[350px] w-full overflow-x-hidden overflow-y-auto rounded-[28px] bg-[#e9efdc] text-[#1b3426] [scrollbar-width:none] dark:bg-[#192920] dark:text-[#e9efdc]">
    <GlassNavbar overlay aria-label="Reading tools" backdrop="[data-reader]" :height="78" :compact-height="48"
      :collapse-distance="180" :tint="0.65" :optics="{ bendMode: 'radial', bendDepth: 0.7, bendCurve: 6, refraction: 0.6 }">
      <template #brand="{ compact }">
        <span class="flex min-w-0 items-center gap-2 text-[13px]"><BookOpen class="hidden shrink-0 @min-[245px]:block" :size="16" />
          <span v-if="compact">The fern</span>
          <span v-else class="text-xs @min-[245px]:text-[13px]">Field notes</span>
        </span>
      </template>
      <template #actions>
        <button type="button" aria-label="Larger type" :aria-pressed="large" class="grid size-10 cursor-pointer place-items-center rounded-full bg-current/10 aria-pressed:bg-current/20" @click="large = !large"><Type :size="16" /></button>
        <button type="button" aria-label="Back to title" class="grid size-10 cursor-pointer place-items-center rounded-full hover:bg-current/10" @click="reader!.scrollTop = 0"><ArrowUp :size="17" /></button>
      </template>
    </GlassNavbar>
    <div class="relative isolate overflow-hidden bg-[#c5e594] px-6 pt-32 pb-8 text-[#163c20]">
      <svg aria-hidden="true" class="absolute top-0 right-[-8%] -z-10 h-full opacity-20 @min-[440px]:opacity-95" viewBox="0 0 300 240">
        <path d="M300 251Q109 209 34 4" fill="none" stroke="#21563a" stroke-width="4" />
        <g v-for="i in 11" :key="i" :transform="`translate(${30+i*8+i*i} ${i*30-i*i}) rotate(${32-i*6})`" fill="#21563a">
          <path d="M0 0Q-10-36 64-63Q58-14 0 0M0 0Q-47 14-77-24Q-20-34 0 0" />
        </g>
      </svg>
      <p class="text-[10px] font-semibold tracking-[0.22em] uppercase">Botany &nbsp; / &nbsp; 06</p>
      <h4 class="mt-1 font-serif text-[clamp(38px,10cqw,64px)] leading-tight tracking-tight">The fern</h4>
    </div>
    <div class="space-y-5 p-6 font-serif leading-relaxed @min-[440px]:px-10" :class="large ? 'text-2xl' : 'text-lg'">
      <p>A green spiral, barely taller than the moss. This is how the fern begins its spring, folded so tightly that the tip is the last thing the light can reach.</p>
      <p>Come back tomorrow. The stem will have straightened a little, releasing one pair of leaves. Each leaf has its own smaller curl.</p>
      <p>By midsummer, stand where you stood in April. The ground is in shade now. Above it, a hundred little fronds lean toward the same gap in the canopy.</p>
    </div>
  </div>
</template>
