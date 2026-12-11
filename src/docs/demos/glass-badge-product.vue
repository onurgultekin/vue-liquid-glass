<script setup lang="ts">
import { GlassBadge } from 'nuxt-vue-liquid-glass'
</script>

<template>
  <div class="relative w-full max-w-xs">
    <div class="flex aspect-[4/3] items-center justify-center rounded-[28px] bg-[#ffd60a]">
      <span class="flex size-40 items-center justify-center rounded-full bg-neutral-900">
        <span class="flex size-14 items-center justify-center rounded-full bg-[#ff375f]">
          <span class="size-2 rounded-full bg-[#ffd60a]" />
        </span>
      </span>
    </div>
    <div class="mt-4 flex items-baseline justify-between gap-4 px-1">
      <p class="text-[17px] font-semibold tracking-tight text-neutral-900 dark:text-white">Night Drive LP</p>
      <p class="text-[15px] text-neutral-600 tabular-nums dark:text-neutral-400">
        <s>$26</s>
        <span class="font-semibold text-neutral-900 dark:text-white">$18</span>
      </p>
    </div>
    <GlassBadge class="absolute -top-2.5 -right-2.5 bg-rose-600" dot-color="#ffd60a">Sale</GlassBadge>
  </div>
</template>
