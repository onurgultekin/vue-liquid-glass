<script setup lang="ts">
import { ArrowLeft, Archive, Flag, Clock, Ellipsis } from '@lucide/vue'
import { GlassButtonGroup, GlassButtonGroupItem, GlassDropdownMenu, GlassDropdownMenuTrigger, GlassDropdownMenuContent, GlassDropdownMenuItem } from 'nuxt-vue-liquid-glass'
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
    <GlassDropdownMenu over="center">
      <GlassButtonGroup>
        <GlassDropdownMenuTrigger as-child>
          <GlassButtonGroupItem aria-label="More" class="px-0"><Ellipsis /></GlassButtonGroupItem>
        </GlassDropdownMenuTrigger>
      </GlassButtonGroup>
      <GlassDropdownMenuContent>
        <GlassDropdownMenuItem>Mark as read</GlassDropdownMenuItem>
        <GlassDropdownMenuItem>Add label</GlassDropdownMenuItem>
        <GlassDropdownMenuItem>Mute thread</GlassDropdownMenuItem>
        <GlassDropdownMenuItem destructive>Delete</GlassDropdownMenuItem>
      </GlassDropdownMenuContent>
    </GlassDropdownMenu>
  </GlassButtonGroup>
</template>
