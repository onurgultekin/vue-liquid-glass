<script setup lang="ts">
import { h, ref } from 'vue'
import { Heart } from '@lucide/vue'
import { GlassButton } from 'nuxt-vue-liquid-glass'

const liked = ref(false)
</script>

<template>
  <div class="flex flex-wrap items-center justify-center gap-3">
    <GlassButton :icon="h(Heart, { fill: liked ? 'currentColor' : 'none' })" :aria-pressed="liked" icon-position="start" @click="liked = !liked">
      {{ liked ? 'Liked' : 'Like' }}
    </GlassButton>
    <GlassButton disabled>Disabled</GlassButton>
    <GlassButton :pull="false">No pull</GlassButton>
    <GlassButton :tint="0.2">Tint 0.2</GlassButton>
  </div>
</template>
