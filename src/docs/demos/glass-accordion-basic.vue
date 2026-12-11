<script setup lang="ts">
import { GlassAccordion, GlassAccordionList, GlassAccordionItem, GlassAccordionContent, GlassAccordionTrigger, GlassAccordionPrevious, GlassAccordionNext, GlassAccordionClose } from 'nuxt-vue-liquid-glass'

const pillars = [
  { value: 'shahada', title: 'Shahada', text: 'The testimony that there is no god but Allah, and that Muhammad is His messenger.' },
  { value: 'salah', title: 'Salah', text: 'Five prayers a day, at dawn, noon, afternoon, sunset and night, facing the Kaaba.' },
  { value: 'zakat', title: 'Zakat', text: 'One fortieth of the savings held for a year, given to those in need.' },
  { value: 'sawm', title: 'Sawm', text: 'The fast of Ramadan: no food or drink from dawn until sunset, for a month.' },
  { value: 'hajj', title: 'Hajj', text: 'The pilgrimage to Mecca, once in a lifetime for those who are able to make it.' },
]
</script>

<template>
  <GlassAccordion class="relative flex h-[34rem] w-full max-w-xl items-center gap-4 px-2">
    <div class="flex flex-col gap-2">
      <GlassAccordionPrevious aria-label="Previous pillar" />
      <GlassAccordionNext aria-label="Next pillar" />
    </div>
    <GlassAccordionList aria-label="The five pillars of Islam">
      <GlassAccordionItem v-for="pillar in pillars" :key="pillar.value" :value="pillar.value">
        <GlassAccordionTrigger>{{ pillar.title }}</GlassAccordionTrigger>
        <GlassAccordionContent>{{ pillar.text }}</GlassAccordionContent>
      </GlassAccordionItem>
    </GlassAccordionList>
    <GlassAccordionClose aria-label="Close" class="absolute end-4 top-4" />
  </GlassAccordion>
</template>
