<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { GlassMediaPlayer } from 'nuxt-vue-liquid-glass'

// The player samples these illustrations directly. No palette prop is needed.
function coast(sky: string, horizon: string, sea: string, x: number) {
  const reflections = Array.from({ length: 32 }, (_, i) => {
    const w = 5 + ((i * 37) % 58)
    return `<path d="M${x - w + (i % 4) * 5} ${229 + i * 5}h${w * 2}" stroke="#fff5be" opacity="${1 - i / 34}" stroke-width="${1 + i % 3}"/>`
  }).join('')
  return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="440" height="440" viewBox="0 0 440 440">
    <defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${horizon}"/></linearGradient>
      <linearGradient id="sea" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".78" stop-color="${sea}"/></linearGradient>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" stitchTiles="stitch"/></filter>
    </defs>
    <path fill="url(#sky)" d="M0 0h440v225H0z"/>
    <circle cx="${x}" cy="158" r="83" fill="#fff3bc"/>
    <path fill="${sea}" opacity=".4" d="M-10 132l102 14 33 19 12-4 20 6 70 50H0zM460 137l-73 18-51 44-80 23h184z"/>
    <path fill="${sea}" d="M-5 114l33 11 29 42 26 13 54 14 9 11 45 20H0zM447 143l-35 16-32 39-22 6-36 20h128z"/>
    <path fill="url(#sea)" d="M0 224h440v216H0z"/>
    ${reflections}
    <path fill="${sea}" d="M0 245l90 8 42 36 86 39 24 24 63 20 15 44 125-10v34H0z"/>
    <path fill="#100f24" opacity=".72" d="M0 270q47 0 70 46t80 44l22 19 51 13 59 48H0zM440 298l-47 23-11 47-48 44-72 28h178z"/>
    <path d="M112 79q12 0 16 8 5-8 16-8M84 94q8 0 12 6 4-6 12-6" stroke="#201c35" stroke-width="3" fill="none"/>
    <path filter="url(#grain)" opacity=".18" d="M0 0h440v440H0z"/>
  </svg>`)
}

const tracks = ref([
  { title: 'Afterglow', artist: 'Alba Santos', cover: coast('#f24139', '#ffb850', '#591638', 258), src: '' },
  { title: 'Glass Tides', artist: 'Rin Ito', cover: coast('#0363d4', '#7deaff', '#08134c', 180), src: '' },
  { title: 'Violet Bay', artist: 'Jonas Dale', cover: coast('#8028df', '#ff9ac4', '#321060', 226), src: '' },
])

// Replace src with your own audio URL in an app. These original 16-second
// loops are generated locally as mono 16-bit PCM at 16 kHz.
function loop(root: number) {
  const wav = new Int16Array(22 + 16000 * 16)
  new Uint8Array(wav.buffer).set(Uint8Array.from(atob('UklGRiTQBwBXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YQDQBwA='), c => c.charCodeAt(0)))
  const notes = [12, 19, 24, 28, 31, 28, 24, 19, 12, 19, 24, 28, 26, 24, 19, 16]
  const chord = [0, -3, -5, 2, 0, -3, -5, -5]
  for (let i = 0; i < wav.length - 22; i++) {
    const t = i / 16000, beat = t % .5, u = t % .25
    const f = root * 2 ** (chord[Math.floor(t / 2)] / 12)
    const note = f * 2 ** (notes[Math.floor(t * 4) % 16] / 12)
    const bell = Math.sin(6.283 * note * u) * Math.exp(-13 * u) * Math.min(1, u * 140, (.25 - u) * 100)
    const bass = Math.sin(6.283 * f * beat) * Math.sin(Math.PI * beat * 2) * Math.exp(-3 * beat)
    const drum = Math.sin(300 * beat - 4 * Math.exp(-65 * beat)) * Math.exp(-31 * beat)
    wav[22 + i] = (6200 * bell + 8500 * bass + 3500 * drum) * Math.min(1, (16 - t) * 5)
  }
  return URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }))
}
onMounted(() => tracks.value.forEach((track, i) => { track.src = loop([110, 146.83, 130.81][i]) }))
onBeforeUnmount(() => tracks.value.forEach(track => URL.revokeObjectURL(track.src)))
</script>

<template>
  <GlassMediaPlayer aria-label="Coastal radio" :tracks="tracks" :volume=".45" expanded />
</template>
