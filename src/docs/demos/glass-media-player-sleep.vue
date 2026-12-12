<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { MoonStar, Repeat1 } from '@lucide/vue'
import { GlassMediaPlayer } from 'nuxt-vue-liquid-glass'

const repeat = ref(false)
const open = ref(false)
const cover = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">
  <defs>
    <radialGradient id="sky"><stop stop-color="#46ffd8"/><stop offset="1" stop-color="#064461"/></radialGradient>
    <pattern id="stars" width="61" height="45" patternUnits="userSpaceOnUse"><circle cx="15" cy="17" r="1" fill="#fff"/></pattern>
  </defs>
  <path fill="url(#sky)" d="M0 0h400v400H0z"/><path fill="url(#stars)" d="M0 0h400v400H0z"/>
  <circle cx="200" cy="182" r="98" fill="#eaffff"/>
  <path d="M0 178l120 66 55-30 79 29 146-63v220H0z" fill="#188587"/>
  <path d="M0 226l71 20 50 29 88-30 98 19 93-16v152H0z" fill="#053951"/>
  <path d="M0 295l73-23 110 39 129-45 88-63v197H0z" fill="#041731"/>
</svg>`)
const tracks = ref([{ title: 'North', artist: 'Night Music', cover, src: '' }])

// A slow chord with contrasting envelopes, 16 s of 12 kHz mono PCM.
onMounted(() => {
  const wav = new Int16Array(22 + 12000 * 16)
  new Uint8Array(wav.buffer).set(Uint8Array.from(atob('UklGRiTcBQBXQVZFZm10IBAAAAABAAEA4C4AAMBdAAACABAAZGF0YQDcBQA='), c => c.charCodeAt(0)))
  for (let i = 0; i < wav.length - 22; i++) {
    const phase = 2 * Math.PI * i / 12000
    const tone = Math.sin(147 * phase) + .65 * Math.sin(220 * phase + Math.sin(phase * .125))
    const chime = Math.sin(370 * phase) * Math.sin(phase / 8) ** 4
    wav[22 + i] = 4800 * (tone + .55 * chime) * Math.sin(phase / 32) ** 2
  }
  tracks.value[0].src = URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }))
})
onBeforeUnmount(() => URL.revokeObjectURL(tracks.value[0].src))
</script>

<template>
  <div data-theme="dark" class="grid w-full max-w-[384px] gap-7 rounded-[32px] bg-[#111934] p-3 text-white"
    style="background-image: radial-gradient(ellipse at 83% 10%, #256481, transparent 70%)">
    <div class="flex items-center gap-2 ps-2">
      <MoonStar :size="20" aria-hidden="true" />
      <h4 class="text-sm font-medium">{{ open ? 'Now playing' : 'Wind down' }}</h4>
      <button type="button" aria-label="Repeat sound" :aria-pressed="repeat" @click="repeat = !repeat"
        class="ms-auto grid size-11 cursor-pointer place-items-center rounded-full bg-white/10 aria-pressed:bg-white aria-pressed:text-black">
        <Repeat1 :size="18" />
      </button>
    </div>
    <GlassMediaPlayer v-model:expanded="open" aria-label="Night sounds" :tracks="tracks" :volume=".4" :loop="repeat" />
  </div>
</template>
