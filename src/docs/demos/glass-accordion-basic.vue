<script setup lang="ts">
import {
  GlassAccordion,
  GlassAccordionPrevious,
  GlassAccordionNext,
  GlassAccordionList,
  GlassAccordionItem,
  GlassAccordionTrigger,
  GlassAccordionContent,
  GlassAccordionClose,
} from 'nuxt-vue-liquid-glass'

const COLS = 15
const ROWS = 13

// Fade the grid lines from full opacity at the center to transparent at the edge.
const fade = (col: number, row: number) => {
  const distance = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2))
  return Math.min(1, Math.max(0, (1 - distance) / 0.45))
}

const pillars = [
  { value: 'shahada', title: 'Shahada', text: 'The testimony that there is no god but Allah, and that Muhammad is His messenger.' },
  { value: 'salah', title: 'Salah', text: 'Five prayers a day, at dawn, noon, afternoon, sunset and night, facing the Kaaba.' },
  { value: 'zakat', title: 'Zakat', text: 'One fortieth of the savings held for a year, given to those in need.' },
  { value: 'sawm', title: 'Sawm', text: 'The fast of Ramadan: no food or drink from dawn until sunset, for a month.' },
  { value: 'hajj', title: 'Hajj', text: 'The pilgrimage to Mecca, once in a lifetime for those who are able to make it.' },
]
</script>

<template>
  <GlassAccordion class="flex h-[34rem] max-w-xl items-center gap-4 px-4 sm:gap-6">
    <div aria-hidden="true" class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(15,40px)]">
      <span v-for="(_, i) in COLS * ROWS" :key="i" class="relative size-10" :style="{ opacity: fade(i % COLS, Math.floor(i / COLS)) }">
        <span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
        <span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
      </span>
    </div>
    <div class="flex flex-col gap-5">
      <GlassAccordionPrevious aria-label="Previous pillar" />
      <GlassAccordionNext aria-label="Next pillar" />
    </div>
    <GlassAccordionList aria-label="The five pillars of Islam">
      <GlassAccordionItem v-for="pillar in pillars" :key="pillar.value" :value="pillar.value">
        <GlassAccordionTrigger>{{ pillar.title }}</GlassAccordionTrigger>
        <GlassAccordionContent>
          <p>
            <span class="font-medium">{{ pillar.title }}.</span>
            {{ pillar.text }}
          </p>
        </GlassAccordionContent>
      </GlassAccordionItem>
    </GlassAccordionList>
    <GlassAccordionClose aria-label="Close" class="absolute end-4 top-4" />
  </GlassAccordion>
</template>
