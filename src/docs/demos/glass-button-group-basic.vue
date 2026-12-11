<script setup lang="ts">
import { ArrowLeft, Archive, Flag, Clock, Ellipsis } from '@lucide/vue'
import { GlassButtonGroup, GlassButtonGroupItem, GlassMenu, GlassMenuContent, GlassMenuItem, GlassMenuTrigger } from 'nuxt-vue-liquid-glass'
</script>

<template>
  <GlassButtonGroup aria-label="Message">
    <GlassButtonGroup class="bg-neutral-900 text-white">
      <GlassButtonGroupItem reveal="Back"><ArrowLeft /></GlassButtonGroupItem>
    </GlassButtonGroup>
    <GlassButtonGroup>
      <GlassButtonGroupItem reveal="Archive"><Archive /></GlassButtonGroupItem>
      <GlassButtonGroupItem reveal="Report"><Flag /></GlassButtonGroupItem>
    </GlassButtonGroup>
    <GlassButtonGroup material="clear">
      <GlassButtonGroupItem reveal="Snooze"><Clock /></GlassButtonGroupItem>
    </GlassButtonGroup>
    <GlassMenu>
      <GlassButtonGroup>
        <GlassMenuTrigger as-child>
          <GlassButtonGroupItem aria-label="More" class="px-0"><Ellipsis /></GlassButtonGroupItem>
        </GlassMenuTrigger>
      </GlassButtonGroup>
      <GlassMenuContent>
        <GlassMenuItem>Mark as read</GlassMenuItem>
        <GlassMenuItem>Add label</GlassMenuItem>
        <GlassMenuItem>Mute thread</GlassMenuItem>
        <GlassMenuItem destructive>Delete</GlassMenuItem>
      </GlassMenuContent>
    </GlassMenu>
  </GlassButtonGroup>
</template>
