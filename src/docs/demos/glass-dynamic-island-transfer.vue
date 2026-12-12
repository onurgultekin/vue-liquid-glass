<script setup lang="ts">
import { ref } from 'vue'
import { Headphones, Pause, RefreshCcw } from '@lucide/vue'
import { GlassDynamicIsland } from 'nuxt-vue-liquid-glass'

const percent = ref<number | null>(null)
const expanded = ref(true)
const playing = ref(true)
</script>

<template>
  <div data-bleed data-transfer class="w-full max-w-[408px] px-3">
    <div class="flex h-28 items-start">
      <GlassDynamicIsland v-model:expanded="expanded" mode="loading" :progress="percent" backdrop="[data-transfer]"
        title="Camera roll" :description="percent === null ? 'Preparing' : percent === 100 ? 'Synced' : 'Syncing'">
        <template #icon>
          <svg class="size-full" viewBox="0 0 44 44">
            <rect width="44" height="44" fill="#c5e9ff" />
            <circle cx="32" cy="11" r="6" fill="#fff6ba" />
            <path d="M0 24L12 12L30 36H0Z" fill="#6376a4" />
            <path d="M0 34L26 19L44 28V44H0Z" fill="#307683" />
            <path d="M0 38L44 30V44H0Z" fill="#9aba76" />
          </svg>
        </template>
        <template #companion>
          <button type="button" :aria-label="playing ? 'Pause audio' : 'Resume audio'"
            class="flex h-9 w-[62px] cursor-pointer items-center justify-center gap-1.5 rounded-full text-[#62dafb]" @click="playing = !playing">
            <component :is="playing ? Headphones : Pause" :size="17" />
            <span class="flex items-center gap-0.5">
              <span v-for="level in [8, 16, 11]" :key="level" class="w-0.5 rounded-full bg-current" :style="{ height: (playing ? level : 3) + 'px' }" />
            </span>
          </button>
        </template>
      </GlassDynamicIsland>
    </div>
    <div class="mx-auto max-w-[322px] rounded-[24px] bg-white px-5 pt-3 pb-1 text-sm font-semibold dark:bg-[#25252a]" @pointerdown.stop>
      <div class="flex items-center justify-between">
        <label class="relative flex flex-1 items-center gap-2">
          Sync progress
          <span class="text-xs text-[#0977e4] tabular-nums dark:text-[#55aeff]">{{ percent === null ? '…' : percent + '%' }}</span>
        </label>
        <button type="button" class="grid size-10 cursor-pointer place-items-center rounded-full hover:bg-current/5" aria-label="Reset sync" @click="percent = null">
          <RefreshCcw aria-hidden="true" :size="17" />
        </button>
      </div>
      <input type="range" min="0" max="100" :value="percent ?? 0" class="block h-11 w-full cursor-pointer accent-[#087aff]" aria-label="Sync progress"
        @input="percent = ($event.target as HTMLInputElement).valueAsNumber" />
    </div>
  </div>
</template>
