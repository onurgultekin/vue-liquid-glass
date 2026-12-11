<script setup lang="ts">
import { h } from 'vue'
import { ArrowLeft, ArrowRight, Plus } from '@lucide/vue'
import { GlassButton } from 'nuxt-vue-liquid-glass'
</script>

<template>
  <div class="flex w-full max-w-xl flex-col gap-10">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
      <code class="w-20 shrink-0 font-mono text-xs text-neutral-600 dark:text-neutral-400">material</code>
      <div class="relative isolate flex flex-wrap items-center gap-2.5">
        <GlassButton size="lg">Clear</GlassButton>
        <GlassButton size="lg" material="tinted" class="bg-blue-600 text-white">Save</GlassButton>
        <GlassButton size="lg" material="tinted" class="bg-rose-600 text-white">Delete</GlassButton>
        <GlassButton size="lg" material="tinted" class="border border-black/15 bg-white text-neutral-900">Share</GlassButton>
      </div>
    </div>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
      <code class="w-20 shrink-0 font-mono text-xs text-neutral-600 dark:text-neutral-400">tint</code>
      <div class="relative isolate flex flex-wrap items-center gap-2.5">
        <span v-for="tint in [0, 0.25, 0.5, 0.75, 1]" :key="tint" class="relative isolate">
          <span aria-hidden="true" class="absolute top-1/2 left-1/2 -z-10 size-16 -translate-1/2 rounded-full bg-[#ff6b35]" />
          <GlassButton size="lg" :tint="tint" class="w-20 px-0">
            {{ tint }}
          </GlassButton>
        </span>
      </div>
    </div>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
      <code class="w-20 shrink-0 font-mono text-xs text-neutral-600 dark:text-neutral-400">size</code>
      <div class="relative isolate flex flex-wrap items-center gap-2.5">
        <GlassButton size="sm" material="tinted" class="bg-emerald-600 text-white">sm</GlassButton>
        <GlassButton size="md" material="tinted" class="bg-emerald-600 text-white">md</GlassButton>
        <GlassButton size="lg" material="tinted" class="bg-emerald-600 text-white">lg</GlassButton>
        <GlassButton size="xl" material="tinted" class="bg-emerald-600 text-white">xl</GlassButton>
      </div>
    </div>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
      <code class="w-20 shrink-0 font-mono text-xs text-neutral-600 dark:text-neutral-400">icon</code>
      <div class="relative isolate flex flex-wrap items-center gap-2.5">
        <GlassButton size="lg" :icon="h(ArrowLeft)" icon-position="start">Back</GlassButton>
        <GlassButton size="lg" material="tinted" class="bg-violet-600 text-white" :icon="h(ArrowRight)">Next</GlassButton>
        <GlassButton size="lg" material="tinted" aria-label="Add" class="w-12 bg-amber-500 !px-0 text-neutral-950">
          <Plus />
        </GlassButton>
      </div>
    </div>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
      <code class="w-20 shrink-0 font-mono text-xs text-neutral-600 dark:text-neutral-400">pull</code>
      <div class="relative isolate flex flex-wrap items-center gap-2.5">
        <GlassButton size="lg" material="tinted" class="bg-neutral-900 text-white dark:bg-white dark:text-neutral-900">
          Hold and drag
        </GlassButton>
        <GlassButton size="lg" :pull="false">Stays put</GlassButton>
      </div>
    </div>
  </div>
</template>
