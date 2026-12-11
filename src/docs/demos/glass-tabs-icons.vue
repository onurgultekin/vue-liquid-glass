<script setup lang="ts">
import { h, ref } from 'vue'
import { List, Grid2x2 } from '@lucide/vue'
import { GlassTabs } from 'nuxt-vue-liquid-glass'

const view = ref('list')
const options = [
  { value: 'list', label: 'List', icon: h(List) },
  { value: 'grid', label: 'Grid', icon: h(Grid2x2) },
]
</script>

<template>
  <GlassTabs v-model="view" aria-label="View" :options="options" />
</template>
