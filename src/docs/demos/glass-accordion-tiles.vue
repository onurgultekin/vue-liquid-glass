<script setup lang="ts">
import { GlassAccordion, GlassAccordionItem, GlassAccordionTrigger, GlassAccordionContent } from 'nuxt-vue-liquid-glass'

const COLS = 13
const ROWS = 11

// Fade the grid lines from full opacity at the center to transparent at the edge.
const fade = (col: number, row: number) => {
  const distance = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2))
  return Math.min(1, Math.max(0, (1 - distance) / 0.45))
}

const questions = [
  {
    value: 'hours',
    question: 'When does the fast begin and end?',
    answer: 'It begins at dawn, with the call to the fajr prayer, and ends at sunset, with the call to maghrib.',
  },
  {
    value: 'excused',
    question: 'Who may leave the fast?',
    answer:
      'The sick and the traveller may leave it and make up the days later. Those who cannot fast at all feed a person in need for each day.',
  },
  {
    value: 'fitr',
    question: 'What is zakat al-fitr?',
    answer:
      'A small charity given for every member of the household before the Eid prayer, so that no one goes without on the day of Eid.',
  },
  {
    value: 'zakat',
    question: 'How is zakat worked out?',
    answer: 'One fortieth of the savings above the nisab that have been held for a lunar year.',
  },
]
</script>

<template>
  <div class="relative isolate flex h-[30rem] w-full max-w-xl items-center justify-center">
    <div aria-hidden="true" class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
      <span v-for="(_, i) in COLS * ROWS" :key="i" class="relative size-10" :style="{ opacity: fade(i % COLS, Math.floor(i / COLS)) }">
        <span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
        <span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
      </span>
    </div>
    <GlassAccordion variant="tiles" :default-value="['hours']" class="max-w-md">
      <GlassAccordionItem v-for="item in questions" :key="item.value" :value="item.value">
        <GlassAccordionTrigger>{{ item.question }}</GlassAccordionTrigger>
        <GlassAccordionContent>{{ item.answer }}</GlassAccordionContent>
      </GlassAccordionItem>
    </GlassAccordion>
  </div>
</template>
