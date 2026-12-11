<script setup lang="ts">
import { ref } from 'vue'
import { GlassSelect } from 'nuxt-vue-liquid-glass'

const value = ref<string | null>(null)
const options = [
  { value: 'standard', label: 'Standard' },
  { value: 'express', label: 'Express' },
  { value: 'same-day', label: 'Same day' },
  { value: 'pickup', label: 'Pickup (closed today)', disabled: true },
]
</script>

<template>
  <GlassSelect v-model="value" label="Delivery" placeholder="Choose a speed" :options="options" />
</template>
