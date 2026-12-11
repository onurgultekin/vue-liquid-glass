<script setup lang="ts">
import { Checkbox } from 'nuxt-vue-liquid-glass'

const colors = { Blue: undefined, Green: '#34c759', Orange: '#ff9500', Pink: '#ff2d55' }
</script>

<template>
  <div class="flex flex-col gap-5">
    <Checkbox v-for="(color, label) in colors" :key="label" :label="label" :color="color" checked />
  </div>
</template>
