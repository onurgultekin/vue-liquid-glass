<script setup lang="ts">
import { GlassAccordion, GlassAccordionItem, GlassAccordionContent, GlassAccordionTrigger } from 'nuxt-vue-liquid-glass'

const pillars = [
  { value: 'shahada', title: 'Shahada', text: 'The testimony that there is no god but Allah, and that Muhammad is His messenger.' },
  { value: 'salah', title: 'Salah', text: 'Five prayers a day, at dawn, noon, afternoon, sunset and night, facing the Kaaba.' },
  { value: 'zakat', title: 'Zakat', text: 'One fortieth of the savings held for a year, given to those in need.' },
  { value: 'sawm', title: 'Sawm', text: 'The fast of Ramadan: no food or drink from dawn until sunset, for a month.' },
  { value: 'hajj', title: 'Hajj', text: 'The pilgrimage to Mecca, once in a lifetime for those who are able to make it.' },
]
</script>

<template>
  <GlassAccordion variant="tiles" class="w-full max-w-md">
      <GlassAccordionItem v-for="pillar in pillars" :key="pillar.value" :value="pillar.value">
        <GlassAccordionTrigger>{{ pillar.title }}</GlassAccordionTrigger>
        <GlassAccordionContent>{{ pillar.text }}</GlassAccordionContent>
      </GlassAccordionItem>
  </GlassAccordion>
</template>
