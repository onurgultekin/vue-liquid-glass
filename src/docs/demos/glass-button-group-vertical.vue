<script setup lang="ts">
import { ref } from 'vue'
import { Plus, Minus, LocateFixed } from '@lucide/vue'
import { GlassButtonGroup, GlassButtonGroupItem, GlassButtonGroupSeparator } from 'nuxt-vue-liquid-glass'

const zoom = ref(3)
</script>

<template>
  <div
    class="relative isolate flex h-80 w-full max-w-xl items-center justify-end overflow-hidden rounded-3xl bg-stone-200 pr-8 dark:bg-stone-800"
  >
    <div aria-hidden="true" class="absolute inset-0 -z-10">
      <span class="absolute top-0 right-0 h-28 w-56 bg-sky-400 dark:bg-sky-700" />
      <span class="absolute right-24 bottom-0 h-36 w-40 bg-emerald-400 dark:bg-emerald-700" />
      <span class="absolute top-8 left-8 h-24 w-40 rounded-xl bg-stone-300 dark:bg-stone-700" />
      <span class="absolute bottom-8 left-8 h-28 w-28 rounded-xl bg-stone-300 dark:bg-stone-700" />
      <span class="absolute bottom-8 left-44 h-28 w-24 rounded-xl bg-amber-300 dark:bg-amber-600" />
      <span class="absolute inset-x-0 top-36 h-5 bg-white dark:bg-stone-600" />
      <span class="absolute inset-y-0 right-16 w-5 bg-white dark:bg-stone-600" />
      <span class="absolute top-12 left-12 text-sm font-semibold text-stone-500 dark:text-stone-400">Zoom {{ zoom }}</span>
    </div>
    <GlassButtonGroup aria-label="Map" orientation="vertical" size="lg">
      <GlassButtonGroupItem aria-label="Zoom in" :disabled="zoom === 5" @click="zoom += 1" class="px-0">
        <Plus />
      </GlassButtonGroupItem>
      <GlassButtonGroupItem aria-label="Zoom out" :disabled="zoom === 1" @click="zoom -= 1" class="px-0">
        <Minus />
      </GlassButtonGroupItem>
      <GlassButtonGroupSeparator />
      <GlassButtonGroupItem aria-label="My location" class="px-0">
        <LocateFixed />
      </GlassButtonGroupItem>
    </GlassButtonGroup>
  </div>
</template>
