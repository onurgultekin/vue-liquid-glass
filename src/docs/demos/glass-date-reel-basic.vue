<script setup lang="ts">
import { ref } from 'vue'
import { GlassDateReel, GlassButton } from 'nuxt-vue-liquid-glass'

const value = ref<string | null>('2027-01-02T09:00')
</script>

<template>
  <div class="flex w-full max-w-md flex-col items-center gap-5">
    <p class="font-semibold">Send at</p>
    <GlassDateReel v-model="value" aria-label="Send at" :minute-step="5" locale="en-US" />
    <div class="flex flex-wrap justify-center gap-2">
      <GlassButton size="sm" @click="value = '2027-01-02T10:00'">In an hour</GlassButton>
      <GlassButton size="sm" @click="value = '2027-01-03T09:00'">Tomorrow, 9:00</GlassButton>
      <GlassButton size="sm" @click="value = '2027-01-04T09:00'">Monday, 9:00</GlassButton>
    </div>
  </div>
</template>
