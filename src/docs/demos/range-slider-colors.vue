<script setup lang="ts">
import { RangeSlider } from 'nuxt-vue-liquid-glass'

const colors = { Blue: undefined, Green: '#34c759', Orange: '#ff9500', Pink: '#ff2d55' }
</script>

<template>
  <div class="flex w-full max-w-sm flex-col gap-8">
    <RangeSlider v-for="(color, label, i) in colors" :key="label" :label="label" :color="color" :value="30 + 15 * i" />
  </div>
</template>
