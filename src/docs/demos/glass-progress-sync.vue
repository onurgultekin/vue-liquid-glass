<script setup lang="ts">
import { ref } from 'vue'
import { Check, CloudUpload, RefreshCw } from '@lucide/vue'
import { GlassProgress } from 'nuxt-vue-liquid-glass'

const syncing = ref(true)
</script>

<template>
  <div class="flex w-full max-w-[348px] flex-col items-center gap-4 rounded-[26px] bg-[#0a3936] px-6 py-6 text-white"
    style="background-image:radial-gradient(ellipse at 50% -30%, #208c7d, transparent 74%)">
    <GlassProgress variant="ring" :size="72" :value="100" :indeterminate="syncing"
      label="Cloud backup" color="#40dbbb" end-color="#c8ff9a">
      <component :is="syncing ? CloudUpload : Check" aria-hidden="true" class="size-6" />
    </GlassProgress>
    <div class="text-center" role="status">
      <p class="text-lg font-semibold tracking-tight">{{ syncing ? 'Syncing library' : 'All up to date' }}</p>
      <p class="mt-1 text-xs text-[#c2dfd9]">{{ syncing ? 'Checking for new files…' : 'Your files are backed up.' }}</p>
    </div>
    <GlassProgress :value="syncing ? null : 100" label="Library scan" color="#40dbbb" end-color="#c8ff9a" :size="14" />
    <button type="button" class="mt-1 flex h-10 cursor-pointer items-center gap-2 rounded-full bg-white/15 px-4 text-sm font-medium hover:bg-white/25"
      @click="syncing = !syncing">
      <component :is="syncing ? Check : RefreshCw" aria-hidden="true" class="size-4" />{{ syncing ? 'Finish sync' : 'Sync again' }}
    </button>
  </div>
</template>
