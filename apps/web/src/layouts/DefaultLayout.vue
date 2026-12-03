<script setup lang="ts">
import { useAuth } from '@/shared/composables/useAuth'
import LoginButton from '@/shared/components/LoginButton.vue'
import SyncBadge from '@/shared/components/SyncBadge.vue'
import UserDisplay from '@/shared/components/UserDisplay.vue'

const { user } = useAuth()
</script>

<template>
  <UToaster />
  <div class="flex w-full items-center justify-center">
    <div class="flex h-20 w-full max-w-[1400px] items-center justify-between px-8 lg:px-0">
      <RouterLink
        to="/"
        class="inline-block text-2xl font-bold"
      >
        minhatabela
        <UBadge
          class="absolute ml-1 rounded-full"
          variant="subtle"
          color="primary"
          label="beta"
        />
      </RouterLink>
      <div class="flex items-center gap-2">
        <UButton
          to="/temporada"
          icon="i-lucide-trophy"
          variant="ghost"
          color="neutral"
          class="rounded-full"
          aria-label="Resumo 2026"
        >
          <span class="hidden sm:inline">Resumo 2026</span>
        </UButton>
        <LoginButton v-if="!user" />
        <template v-else>
          <SyncBadge />
          <UserDisplay />
        </template>
      </div>
    </div>
  </div>

  <div class="flex w-full justify-center">
    <div class="w-full max-w-[1400px]">
      <slot />
    </div>
  </div>

  <footer class="flex justify-center py-8 text-slate-300">
    minhatabela {{ new Date().getFullYear() }} |
    <a
      href="https://alexislopes.com.br"
      target="_blank"
      class="ml-2"
      >alexislopes</a
    >
  </footer>
</template>
