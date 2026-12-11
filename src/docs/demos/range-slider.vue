<script setup lang="ts">
import { ref } from 'vue'
import { RangeSlider } from 'nuxt-vue-liquid-glass'

const brightness = ref(40)
</script>

<template>
  <div class="w-full max-w-sm">
    <RangeSlider v-model="brightness" label="Brightness" start-icon="moon" end-icon="sun" />
  </div>
</template>
