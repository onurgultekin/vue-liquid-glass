<script setup lang="ts">
import { ref } from 'vue'
import { GlassButton, GlassInput, GlassInputError } from 'nuxt-vue-liquid-glass'

import { Field, FieldLabel } from '@ui-sdk/vue/field'
const email = ref('')
const subscribed = ref(false)
</script>

<template>
  <form class="flex w-full flex-wrap items-center justify-center gap-6" @submit.prevent="subscribed = true">
    <Field name="email" class="relative">
      <FieldLabel class="absolute bottom-full mb-2 px-4 text-sm font-medium">Email</FieldLabel>
      <GlassInput v-model="email" size="lg" type="email" required autocomplete="email" placeholder="you@example.com" class="max-w-full" @value-change="subscribed = false" />
      <GlassInputError match="valueMissing">Enter your email address.</GlassInputError>
      <GlassInputError match="typeMismatch">Enter a valid email address.</GlassInputError>
    </Field>
    <GlassButton type="submit" size="lg" material="tinted" class="bg-blue-600 text-white">{{ subscribed ? 'Subscribed' : 'Subscribe' }}</GlassButton>
  </form>
</template>
