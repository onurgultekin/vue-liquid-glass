<script setup lang="ts">
import { ref } from 'vue'
import { AlarmClock } from '@lucide/vue'
import { GlassPopover, GlassPopoverTrigger, GlassPopoverContent, GlassPopoverTitle, GlassPopoverDescription, GlassPopoverClose } from 'nuxt-vue-liquid-glass'

const reminder = ref('Remind me')
const times = ['In an hour', 'Tonight at 8', 'Tomorrow morning']
</script>

<template>
  <GlassPopover>
    <GlassPopoverTrigger><AlarmClock /> {{ reminder }}</GlassPopoverTrigger>
    <GlassPopoverContent>
      <GlassPopoverTitle>Remind me</GlassPopoverTitle>
      <GlassPopoverDescription>We will send one notification, then leave you alone.</GlassPopoverDescription>
      <GlassPopoverClose v-for="time in times" :key="time" class="justify-start px-4" @click="reminder = time">{{ time }}</GlassPopoverClose>
    </GlassPopoverContent>
  </GlassPopover>
</template>
