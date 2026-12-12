<script setup lang="ts">
import { ref } from 'vue'
import { Heart } from '@lucide/vue'
import { GlassTooltip, GlassTooltipContent, GlassTooltipTrigger } from 'nuxt-vue-liquid-glass'

const hints = ref(true)
const liked = ref(false)
</script>

<template>
  <div class="w-full max-w-[350px]">
    <label class="mb-3 flex cursor-pointer items-center gap-2 text-sm font-medium">
      <input v-model="hints" type="checkbox" class="size-4 accent-[#6351d4]" /> Show hints
    </label>
    <article class="overflow-hidden rounded-[26px] bg-[#1f1c36] text-white shadow-lg">
      <svg aria-hidden="true" viewBox="0 0 350 148" class="w-full bg-[#ffac82]">
        <circle cx="183" cy="87" r="55" fill="#fff1ae" />
        <path d="M0 72Q57 18 163 88T350 42V148H0Z" fill="#d25d85" />
        <path d="M0 94Q55 130 200 75T350 51V148H0Z" fill="#734ca3" />
        <path d="M0 89Q96 58 211 109T350 86V148H0Z" fill="#47307b" />
        <path d="M0 124Q88 162 183 122T350 109V148H0Z" fill="#1f1c36" />
      </svg>
      <div class="flex items-center gap-2 px-5 pt-2 pb-5">
        <div>
          <h4 class="text-lg font-semibold tracking-tight">Afterglow</h4>
          <p class="text-sm text-white/70" aria-live="polite">{{ liked ? 'In your favourites' : 'Landscape print' }}</p>
        </div>
        <GlassTooltip :disabled="!hints" :close-on-press="false">
          <GlassTooltipTrigger aria-label="Favourite" :aria-pressed="liked" class="ml-auto grid size-11 place-items-center rounded-full bg-white/10 hover:bg-white/20"
            @click="liked = !liked">
            <Heart aria-hidden="true" :size="21" :fill="liked ? '#ff86ac' : 'none'" :class="{ 'text-[#ff86ac]': liked }" />
          </GlassTooltipTrigger>
          <GlassTooltipContent tone="dark" side="left" :bead="false">
            {{ liked ? 'Saved to favourites' : 'Save this print' }}
          </GlassTooltipContent>
        </GlassTooltip>
      </div>
    </article>
  </div>
</template>
