<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { AudioLines, ListMusic } from '@lucide/vue'
import { GlassMediaPlayer } from 'nuxt-vue-liquid-glass'

function print(ink: string, paper: string, angle: number) {
  const lines = Array.from({ length: 17 }, (_, i) =>
    `<ellipse rx="${42 + i * 5}" ry="130" transform="rotate(${i * angle})"/>`).join('')
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320">
    <path fill="${paper}" d="M0 0h320v320H0z"/><circle cx="160" cy="160" r="145" fill="${ink}"/>
    <g transform="translate(160 160)" stroke="${paper}" stroke-width="1.8" fill="none">${lines}</g>
    <circle cx="160" cy="160" r="26" fill="${paper}"/><circle cx="160" cy="160" r="9" fill="${ink}"/>
  </svg>`)
}
const index = ref(0)
const tracks = ref([
  { title: 'Loops', artist: 'Papier', cover: print('#132e70', '#72dbef', 7), src: '' },
  { title: 'Tangerine', artist: 'Oslo Sound', cover: print('#dc4509', '#ffda5b', 13), src: '' },
  { title: 'Intervals', artist: 'Nina Fox', cover: print('#152d19', '#c0ef41', 19), src: '' },
])

// Three short local plucked-string patterns, 12 s of 12 kHz mono PCM.
onMounted(() => tracks.value.forEach((track, n) => {
  const wav = new Int16Array(22 + 12000 * 12)
  new Uint8Array(wav.buffer).set(Uint8Array.from(atob('UklGRiRlBABXQVZFZm10IBAAAAABAAEA4C4AAMBdAAACABAAZGF0YQBlBAA='), c => c.charCodeAt(0)))
  const notes = [0, 7, 10, 14, 12, 7, 3, 10]
  for (let i = 0; i < wav.length - 22; i++) {
    const u = (i % 4500) / 12000
    const step = (Math.floor(i / 4500) * (n * 2 + 1)) % 8
    const phase = Math.PI * 2 * u * 164.81 * 2 ** ((notes[step] + n * 2) / 12)
    wav[22 + i] = (8500 * Math.sin(phase) + 2400 * Math.sin(phase * 2.003)) * Math.exp(-10 * u) * Math.min(1, u * 100, (.375 - u) * 120)
  }
  track.src = URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }))
}))
onBeforeUnmount(() => tracks.value.forEach(track => URL.revokeObjectURL(track.src)))
</script>

<template>
  <div class="grid w-full max-w-[360px] gap-3">
    <div class="rounded-3xl bg-[#fffaf2] p-3 text-neutral-950">
      <h4 class="flex items-center gap-2 px-2 pt-1 pb-2 text-sm font-semibold"><ListMusic :size="18" /> Studio picks</h4>
      <button v-for="(track, i) in tracks" :key="track.title" type="button" :aria-pressed="i === index"
        class="flex w-full cursor-pointer items-center gap-3 rounded-2xl p-2 text-left aria-pressed:bg-black/8"
        @click="index = i">
        <img :src="track.cover" alt="" class="size-11 rounded-lg" />
        <span class="min-w-0">
          <strong class="block truncate text-sm">{{ track.title }}</strong>
          <span class="block truncate text-xs opacity-70">{{ track.artist }}</span>
        </span>
        <AudioLines v-if="i === index" aria-hidden="true" class="ms-auto me-2 shrink-0" :size="19" />
      </button>
    </div>
    <GlassMediaPlayer v-model:index="index" aria-label="Studio queue" :tracks="tracks" :volume=".45" />
  </div>
</template>
