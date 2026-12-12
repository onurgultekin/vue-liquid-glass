<script setup lang="ts">
import { ref } from 'vue'
import { Cloud, Info } from '@lucide/vue'
import { GlassTooltip, GlassTooltipContent, GlassTooltipTrigger } from 'nuxt-vue-liquid-glass'

const open = ref(false)
const files = [
  { kind: 'Photos', value: 42, colour: '#3b7aff' },
  { kind: 'Videos', value: 23, colour: '#9275fc' },
  { kind: 'Trash', value: 9, colour: '#ff9054' },
]
</script>

<template>
  <section class="w-full max-w-[350px] rounded-[26px] bg-white p-5 text-neutral-950 shadow-lg dark:bg-neutral-800 dark:text-white">
    <div class="flex items-center gap-2">
      <Cloud aria-hidden="true" :size="21" />
      <h4 class="font-semibold">Storage</h4>
      <GlassTooltip v-model:open="open" toggleable>
        <GlassTooltipTrigger aria-label="About storage" class="ml-auto grid size-11 place-items-center rounded-full"
          :class="open ? 'bg-[#3b7aff] text-white' : 'bg-current/5 hover:bg-current/10'">
          <Info aria-hidden="true" :size="19" />
        </GlassTooltipTrigger>
        <GlassTooltipContent side="bottom" align="end">
          Files in the trash still use storage. They disappear after 30 days.
        </GlassTooltipContent>
      </GlassTooltip>
    </div>
    <p class="my-4 text-sm"><strong class="mr-1 text-3xl tracking-tight">74 GB</strong> of 100 GB used</p>
    <div aria-hidden="true" class="flex h-3 gap-0.5 overflow-hidden rounded-full">
      <span v-for="file in files" :key="file.kind" :style="{ width: file.value + '%', backgroundColor: file.colour }" />
      <span class="flex-1 bg-current/10" />
    </div>
    <ul class="mt-4 grid gap-1.5 text-sm">
      <li v-for="file in files" :key="file.kind" class="flex items-center gap-2">
        <span class="size-2 rounded-full" :style="{ backgroundColor: file.colour }" />
        {{ file.kind }} <span class="ml-auto tabular-nums">{{ file.value }} GB</span>
      </li>
    </ul>
  </section>
</template>
