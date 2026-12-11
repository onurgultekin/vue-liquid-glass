<script setup lang="ts">
import { ref } from 'vue'
import { GlassActionButton, GlassButton } from 'nuxt-vue-liquid-glass'

const paid = ref(false)
const pay = () => new Promise(resolve => setTimeout(resolve, 1200))
function complete() { paid.value = true }
</script>

<template>
  <div>
    <GlassButton v-if="paid" @click="paid = false">Back to the order</GlassButton>
    <GlassActionButton v-else :on-action="pay" :sweep="{ from: 'center', change: complete }" pending-label="Paying" success-label="Paid">Pay now</GlassActionButton>
  </div>
</template>
