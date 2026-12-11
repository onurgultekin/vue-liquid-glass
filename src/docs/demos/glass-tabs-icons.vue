<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { LayoutGrid, List, Rows3 } from '@lucide/vue'
import { GlassTabs } from 'nuxt-vue-liquid-glass'

const layouts = [
  { value: 'list', label: 'List', icon: h(List), blocks: 4, columns: 'grid-cols-1', block: 'h-6' },
  { value: 'grid', label: 'Grid', icon: h(LayoutGrid), blocks: 6, columns: 'grid-cols-3', block: 'h-14' },
  { value: 'rows', label: 'Rows', icon: h(Rows3), blocks: 2, columns: 'grid-cols-1', block: 'h-14' },
]
const layout = ref('grid')
const preview = computed(() => layouts.find((item) => item.value === layout.value)!)
</script>

<template>
  <div class="flex flex-col items-center gap-8">
    <div aria-hidden="true" class="grid h-[120px] w-72 content-start gap-2" :class="preview.columns">
      <span v-for="i in preview.blocks" :key="i" class="rounded-lg bg-black/10 dark:bg-white/10" :class="preview.block" />
    </div>
    <GlassTabs v-model="layout" aria-label="Layout" size="lg" :options="layouts" />
  </div>
</template>
