<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { FlipHorizontal2, Palette, RotateCcw, RotateCw } from '@lucide/vue'
import { GlassFloatingToolbar, type GlassFloatingToolbarContext } from 'nuxt-vue-liquid-glass'

const inks = ['#ff4926', '#ffad20', '#202347', '#fa5189']
const fish = ref([
  { name: 'Sora', turn: 0, mirror: false, ink: 0 },
  { name: 'Momo', turn: 0, mirror: false, ink: 1 },
])
const selected = ref(0)
const tools = computed(() => {
  const koi = fish.value[selected.value]
  return [
    { value: 'rotate', label: 'Rotate', icon: h(RotateCw) },
    { value: 'flip', label: 'Mirror', icon: h(FlipHorizontal2), pressed: koi.mirror },
    { value: 'reset', label: 'Reset fish', icon: h(RotateCcw), disabled: !koi.turn && !koi.mirror && koi.ink === selected.value },
    { value: 'color', label: 'Change ink', icon: h(Palette) },
  ]
})
function edit(action: string, context: GlassFloatingToolbarContext) {
  if (context.type !== 'object') return
  const koi = fish.value.find(item => item.name === context.value)!
  if (action === 'rotate') koi.turn += 45
  if (action === 'flip') koi.mirror = !koi.mirror
  if (action === 'color') koi.ink = (koi.ink + 1) % inks.length
  if (action === 'reset') Object.assign(koi, { turn: 0, mirror: false, ink: selected.value })
}
</script>

<template>
  <GlassFloatingToolbar v-slot="{ trigger, active }" mode="object" default-target="Sora" aria-label="Edit fish"
    :items="tools" :close-on-action="false" backdrop=".pond" live class="pond" @action="edit">
    <div aria-hidden="true" class="ripples">
      <svg class="absolute inset-0 size-full" viewBox="0 0 500 340" preserveAspectRatio="xMidYMid slice">
        <g fill="none" stroke="#9aefff">
          <g v-for="pos in ['translate(124 169)', 'translate(416 218)']" :key="pos" :transform="pos">
            <ellipse v-for="n in 7" :key="n" :rx="40+n*27" :ry="34+n*23" :opacity=".27-n*.025"
              :stroke-width="n%3 + .4" :stroke-dasharray="(80+n*7) + ' 15 9 38'" :transform="'rotate('+n*14+')'" />
          </g>
        </g>
        <g v-for="pos in ['translate(479 34) rotate(7)', 'translate(393 -9) scale(.75) rotate(-42)', 'translate(23 249) scale(.65) rotate(152)']"
          :key="pos" :transform="pos">
          <path d="M-58 17A61 61 0 1 1-39 47L-3 2Z" fill="#002c69" opacity=".42" transform="translate(-5 9)" />
          <path d="M-58 17A61 61 0 1 1-39 47L-3 2Z" fill="#44ca94" />
          <path d="M-58 17A61 61 0 0 1 31-52L-3 2Z" fill="#a7ee8d" />
          <path v-for="n in 10" :key="n" d="M-3 2-42-34" stroke="#127459" opacity=".24" :transform="'rotate('+ (n*30-20) +')'" />
        </g>
        <g fill="#fff3cf" opacity=".83">
          <path v-for="pos in ['translate(39 105)', 'translate(340 100) scale(.7)', 'translate(211 280) scale(.8)', 'translate(354 92) scale(.3)']" :key="pos"
            :transform="pos" d="M0-12Q0 0 10 0Q0 0 0 12Q0 0-10 0Q0 0 0-12" />
          <circle v-for="n in 24" :key="n" :cx="(n*73)%500" :cy="(n*n*7)%340" :r="1+n%3" opacity=".55" />
        </g>
      </svg>
    </div>
    <button v-for="(koi, index) in fish" :key="koi.name" v-bind="trigger(koi.name)"
      :aria-label="'Edit ' + koi.name" class="koi" @click="selected = index">
      <svg aria-hidden="true" viewBox="0 0 224 120" :style="{
        color: inks[koi.ink], transform: 'rotate(' + (koi.turn + (index ? 195 : -23)) + 'deg) scaleX(' + (koi.mirror ? -1 : 1) + ')',
      }">
        <g fill="#ffefce">
          <path d="M65 51Q76 20 42 5Q48 32 25 43Q49 50 65 63M54 47Q44 76 12 56Q44 56 24 23Q52 34 54 47" />
          <path d="M120 55Q125 18 85 6Q70 32 106 56M129 82Q100 93 108 116Q151 117 157 85" />
        </g>
        <path fill="currentColor" d="M59 48Q69 25 49 17Q54 36 36 42L58 51M109 51Q85 40 85 19Q111 27 113 51M129 91Q115 95 114 111Q135 110 147 94" />
        <path fill="#fff8e5" d="M44 45Q55 35 92 42C139 42 152 25 184 41Q207 52 212 76Q211 99 166 101C112 103 100 55 44 51Z" />
        <path fill="currentColor" d="M53 41Q72 35 94 42Q83 49 91 65Q74 54 52 51ZM114 41C131 41 133 36 152 36Q134 60 159 72Q129 70 131 91Q106 76 107 64Q129 60 114 41ZM170 39Q184 39 194 52C178 59 190 75 171 73Q153 53 170 39M157 88Q173 75 186 87Q192 93 203 91Q193 100 165 101Z" />
        <path fill="#ffefce" d="M161 64Q131 59 91 48Q128 47 161 64" />
        <g fill="#182036">
          <circle cx="201" cy="69" r="4" /><circle cx="191" cy="88" r="4" />
          <circle cx="100" cy="47" r="5" /><circle cx="127" cy="65" r="3" /><circle cx="150" cy="83" r="6" />
        </g>
        <path d="M208 73Q219 69 221 78M202 88Q211 98 218 93" stroke="#fff9e8" stroke-width="2" fill="none" />
      </svg>
    </button>
    <div class="legend">
      <span>Koi pond</span>
      <span aria-live="polite">{{ active || 'Tap a fish to edit' }}</span>
    </div>
  </GlassFloatingToolbar>
</template>

<style scoped>
.pond {
  container-type: inline-size; width: 100%; max-width: 510px; height: clamp(292px, 67vw, 340px);
  overflow: clip; border-radius: 28px; color: #fff9e9;
  background: radial-gradient(ellipse at 16% 0, #40deda, transparent 58%), linear-gradient(150deg, #1cb4c4, #115ac0 53%, #122b7b);
}
.ripples { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(ellipse at 85% 35%, #57bfea80, transparent 50%) }
.koi { position: absolute; width: 41%; min-height: 44px; left: 8%; top: 46%; translate: 0 -50%; border-radius: 50%; cursor: pointer; touch-action: manipulation }
.koi + .koi { width: 36%; left: 59%; top: 61% }
.koi svg { width: 100%; filter: drop-shadow(-4px 10px 3px #02275855); overflow: visible; border-radius: 50% }
.koi[aria-expanded=true] svg { outline: 1.5px dashed #fff8dfcc; outline-offset: 6px }
.koi:focus-visible { outline: 3px solid white; outline-offset: 5px }
.legend { position: absolute; bottom: 6%; left: 6%; right: 6%; display: flex; align-items: center; justify-content: space-between; pointer-events: none }
.legend span:first-child { font: italic clamp(20px, 6.5cqw, 34px)/1 Georgia, serif; letter-spacing: -.04em }
.legend span + span { font-size: clamp(11px, 3.8cqw, 14px); font-weight: 550 }
@media (prefers-reduced-motion: no-preference) {
  .koi svg { transition: transform .43s cubic-bezier(.21,1.34,.45,1), color .24s }
  .koi { transition: scale .24s cubic-bezier(.22,1.56,.45,1) }
  .koi:hover { scale: 1.04 }
  .koi:active { scale: .94 }
}
</style>
