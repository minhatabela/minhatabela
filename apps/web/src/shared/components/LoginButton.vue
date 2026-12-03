<script setup lang="ts">
import { useAuth } from '@/shared/composables/useAuth'

const { login } = useAuth()
</script>

<template>
  <UBadge
    variant="subtle"
    icon="i-lucide-log-in"
    class="cursor-pointer rounded-full"
    size="lg"
    trailing-icon="i-lucide-chevron-right"
    @click="login"
  >
    Entrar
  </UBadge>
</template>
