<script setup lang="ts">
import { computed, ref } from 'vue'
import { FlipHorizontal2, Grid2X2, Palette, RotateCw } from '@lucide/vue'
import { GlassTooltip, GlassTooltipContent, GlassTooltipShortcut, GlassTooltipTrigger } from 'nuxt-vue-liquid-glass'

const palettes = [
  { name: 'Sorbet', paper: '#ffb8da', ink: '#3731d8', petal: '#ff481b', sun: '#fff17a' },
  { name: 'Lagoon', paper: '#b7f0ee', ink: '#085048', petal: '#7582ff', sun: '#edff79' },
  { name: 'Citrus', paper: '#ffed9f', ink: '#254222', petal: '#ff87be', sun: '#ff7320' },
]
const index = ref(0)
const colours = computed(() => palettes[index.value])
const flip = ref(false)
const grid = ref(false)
const angle = ref(0)
const tools = [
  { key: 'f', label: 'Flip', hint: 'Mirror the print', icon: FlipHorizontal2, run: () => flip.value = !flip.value },
  { key: 'r', label: 'Rotate', hint: 'Turn 45°', icon: RotateCw, run: () => angle.value += 45 },
  { key: 'c', label: 'Colours', hint: 'Next palette', icon: Palette, run: () => index.value = (index.value + 1) % palettes.length },
  { key: 'g', label: 'Grid', hint: 'Toggle guides', icon: Grid2X2, run: () => grid.value = !grid.value },
]

// Letter shortcuts only apply while a tool has focus.
function shortcut(event: KeyboardEvent) {
  if (event.altKey || event.metaKey || event.ctrlKey || event.repeat) return
  tools.find(tool => tool.key === event.key.toLowerCase())?.run()
}
</script>

<template>
  <div data-bleed class="flex w-full justify-center px-3">
    <div data-print class="relative isolate flex h-[290px] w-full max-w-[460px] flex-col items-center justify-end overflow-hidden rounded-[26px] pb-5"
      :style="{ backgroundColor: colours.paper }">
      <svg :key="`${index}-${flip}-${angle}-${grid}`" viewBox="0 0 460 290" preserveAspectRatio="xMidYMid slice"
        class="absolute inset-0 -z-10 size-full" role="img" :aria-label="`${colours.name} floral print, rotated ${angle % 360} degrees`">
        <g :transform="`translate(230 145) scale(${flip ? -1 : 1} 1) rotate(${angle})`">
          <g transform="translate(-108 69) rotate(-25)">
            <ellipse v-for="i in 9" :key="i" :transform="`rotate(${i * 40})`" cy="-83" rx="42" ry="103" :fill="colours.ink" />
            <circle r="58" :fill="colours.sun" />
          </g>
          <g transform="translate(82 -60) rotate(9)">
            <ellipse v-for="i in 13" :key="i" :transform="`rotate(${i * 360 / 13})`" cy="-84" rx="25" ry="112" :fill="colours.petal" />
            <circle r="65" :fill="colours.ink" />
            <circle v-for="i in 6" :key="'ring-' + i" :r="5 + i * 8" :stroke="colours.sun" stroke-width="3.5" fill="none" />
          </g>
        </g>
        <g v-if="grid" stroke="white" stroke-opacity=".85">
          <path d="M153 0v290M307 0v290M0 97h460M0 193h460" />
        </g>
      </svg>
      <span aria-live="polite" class="absolute top-4 left-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-neutral-950">
        {{ colours.name }} · 0{{ index + 1 }}
      </span>
      <div role="group" aria-label="Edit print" class="flex rounded-full bg-[#1a1827] p-1.5 text-white shadow-xl" @keydown="shortcut">
        <GlassTooltip v-for="tool in tools" :key="tool.key" :shortcut="tool.key" :default-open="tool.key === 'c'" :delay="320">
          <GlassTooltipTrigger :aria-label="tool.label" :aria-pressed="tool.key === 'f' ? flip : tool.key === 'g' ? grid : undefined"
            class="grid size-11 place-items-center rounded-full hover:bg-white/15 focus-visible:outline-white aria-pressed:bg-white/20"
            @click="tool.run">
            <component :is="tool.icon" :size="20" aria-hidden="true" />
          </GlassTooltipTrigger>
          <GlassTooltipContent backdrop="[data-print]" tone="light" :tint="0.74" :side-offset="19">
            {{ tool.hint }} <GlassTooltipShortcut />
          </GlassTooltipContent>
        </GlassTooltip>
      </div>
    </div>
  </div>
</template>
