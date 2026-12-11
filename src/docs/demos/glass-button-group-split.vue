<script setup lang="ts">
import { ChevronDown, GitBranch, Copy } from '@lucide/vue'
import { GlassButtonGroup, GlassButtonGroupItem, GlassButtonGroupSeparator, GlassButtonGroupText } from 'nuxt-vue-liquid-glass'

const sizes = ['sm', 'md', 'lg'] as const
</script>

<template>
  <div class="flex flex-col items-center gap-10">
    <div class="flex flex-wrap items-center justify-center gap-4">
      <GlassButtonGroup size="lg" class="bg-blue-600 text-white">
        <GlassButtonGroupItem>Follow</GlassButtonGroupItem>
        <GlassButtonGroupSeparator />
        <GlassButtonGroupItem aria-label="Follow options">
          <ChevronDown />
        </GlassButtonGroupItem>
      </GlassButtonGroup>
      <GlassButtonGroup size="lg" class="bg-neutral-900 text-white dark:bg-white dark:text-neutral-900">
        <GlassButtonGroupText>
          <GitBranch />
          main
        </GlassButtonGroupText>
        <GlassButtonGroupSeparator />
        <GlassButtonGroupItem>
          <Copy />
          Copy
        </GlassButtonGroupItem>
      </GlassButtonGroup>
    </div>
    <div class="flex flex-wrap items-center justify-center gap-4">
      <GlassButtonGroup v-for="size in sizes" :key="size" :size="size" class="bg-emerald-600 text-white">
        <GlassButtonGroupItem>Cut</GlassButtonGroupItem>
        <GlassButtonGroupItem>Copy</GlassButtonGroupItem>
        <GlassButtonGroupItem>Paste</GlassButtonGroupItem>
      </GlassButtonGroup>
    </div>
  </div>
</template>
