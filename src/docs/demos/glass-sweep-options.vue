<script setup lang="ts">
import { ref } from 'vue'
import { GlassButton, GlassTabs, sweepPage, sweepFrom, type SweepFrom } from 'nuxt-vue-liquid-glass'

const count = ref(0)
const from = ref<SweepFrom>('center')
const options = ['top', 'right', 'bottom', 'left', 'center'].map(value => ({ value, label: value }))
const colors = ref(['#0d4d1e', '#3fae2a', '#86d44a', '#e4f5dc'])
function play(event: MouseEvent) {
  const origin = sweepFrom(event.currentTarget as Element, from.value)
  const change = () => { count.value++ }
  if (!sweepPage({ ...origin, from: from.value, colors: colors.value, change, work: Promise.resolve() })) change()
}
</script>

<template>
  <div class="flex flex-col items-center gap-6">
    <GlassTabs v-model="from" size="sm" aria-label="From" :options="options" />
    <div class="flex gap-3">
      <input v-for="(_, i) in colors" :key="i" v-model="colors[i]" type="color" :aria-label="'Colour ' + (i + 1)" />
    </div>
    <GlassButton size="lg" @click="play">Play {{ count }}</GlassButton>
  </div>
</template>
