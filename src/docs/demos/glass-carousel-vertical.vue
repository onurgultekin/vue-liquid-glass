<script setup lang="ts">
import { GlassCarousel, GlassCarouselSlides, GlassCarouselControls, GlassCarouselItem } from 'nuxt-vue-liquid-glass'

const fruits = { Peach: 'bg-orange-500', Plum: 'bg-violet-600', Pear: 'bg-green-600', Cherry: 'bg-red-500' }
</script>

<template>
  <GlassCarousel aria-label="Fruit" :interval="3000" :default-page="2" orientation="vertical" height="420px" slide-size="65cqh">
    <GlassCarouselSlides bend>
      <GlassCarouselItem v-for="(color, fruit) in fruits" :key="fruit">
        <div :class="color" class="grid h-64 place-items-center rounded-3xl text-4xl font-bold text-white">{{ fruit }}</div>
      </GlassCarouselItem>
    </GlassCarouselSlides>
    <GlassCarouselControls />
  </GlassCarousel>
</template>
