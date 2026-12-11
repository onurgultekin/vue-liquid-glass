<script setup lang="ts">
import { RangeSlider } from 'nuxt-vue-liquid-glass'

const colors = { Blue: '#007aff', Green: '#34c759', Orange: '#ff9500', Pink: '#ff2d55' }
</script>

<template>
  <div class="grid w-full max-w-xs gap-4">
    <RangeSlider v-for="(color, label, i) in colors" :key="label" :label="label" :color="color" :value="30 + 15 * i" />
  </div>
</template>
