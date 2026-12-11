<script setup lang="ts">
import { ref } from 'vue'
import { GlassButtonGroup, GlassButtonGroupItem, GlassButtonGroupSeparator, GlassButtonGroupText } from 'nuxt-vue-liquid-glass'

const quantity = ref(1)
</script>

<template>
  <GlassButtonGroup aria-label="Quantity" class="bg-blue-600 text-white">
    <GlassButtonGroupItem aria-label="Decrease" :disabled="quantity === 1" @click="quantity--">−</GlassButtonGroupItem>
    <GlassButtonGroupSeparator />
    <GlassButtonGroupText>{{ quantity }}</GlassButtonGroupText>
    <GlassButtonGroupSeparator />
    <GlassButtonGroupItem aria-label="Increase" @click="quantity++">+</GlassButtonGroupItem>
  </GlassButtonGroup>
</template>
