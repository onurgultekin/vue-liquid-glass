<script setup lang="ts">
import { ref } from 'vue'
import { Checkbox } from 'nuxt-vue-liquid-glass'

const remember = ref(true)
</script>

<template>
  <div class="flex flex-col gap-4">
    <Checkbox v-model="remember" label="Remember this device" />
    <Checkbox label="Circle" shape="circle" :default-checked="false" />
  </div>
</template>
