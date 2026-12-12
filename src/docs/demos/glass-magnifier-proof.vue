<script setup lang="ts">
import { ref } from 'vue'
import { GlassMagnifier } from 'nuxt-vue-liquid-glass'

const italic = ref(false)
</script>

<template>
  <div class="@container w-full max-w-[436px] overflow-hidden rounded-xl bg-[#fbf3df] text-[#322417] shadow-lg shadow-black/10">
    <div class="flex items-center justify-between border-b border-current/20 px-4 py-2 text-xs">
      <span class="font-mono text-[10px] tracking-widest uppercase">Proof · 04</span>
      <button type="button" class="flex items-center gap-2 rounded-full border border-current/30 px-3 py-1.5 aria-pressed:bg-[#322417] aria-pressed:text-[#fbf3df]"
        :aria-pressed="italic" @click="italic = !italic">
        <i class="font-serif text-lg leading-none">ƒ</i> Italic
      </button>
    </div>
    <GlassMagnifier aria-label="Inspect letter shapes" :size="116" :zoom="2.5" :rest="{ x: .42, y: .57 }"
      class="cursor-crosshair px-4 pt-4 pb-5 @min-[320px]:px-7" style="font-family: Georgia, serif">
      <div class="mb-2 flex items-end justify-between text-[#b0361d]">
        <p class="text-[clamp(36px,14cqw,62px)] leading-none tracking-[-.05em]">Folium</p>
        <span class="text-3xl">❧</span>
      </div>
      <p class="mb-4 border-y border-current/40 py-1 text-[11px] tracking-wider">Vol. XV &emsp; Notes on botany</p>
      <div :style="{ fontStyle: italic ? 'italic' : 'normal' }">
        <p class="text-[15px] leading-snug">At first light, the leaves of the silver fern unfold. Each frond holds a smaller copy of its curve.</p>
        <p class="mt-3 text-[12px] leading-normal">Look closer at the underside. Rows of tiny, cinnamon-coloured dots trace the veins, like the punctuation in a line of type.</p>
      </div>
      <p class="mt-4 text-center text-[12px] tracking-[.2em] text-[#b0361d]">æ · Œ · ﬁ · ﬂ · ß · ¶</p>
    </GlassMagnifier>
  </div>
</template>
