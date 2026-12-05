<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useAuth } from '@/shared/composables/useAuth'
import LoginButton from '@/shared/components/LoginButton.vue'
import SyncBadge from '@/shared/components/SyncBadge.vue'
import UserDisplay from '@/shared/components/UserDisplay.vue'

const { user } = useAuth()
const scrolled = ref(false)

function onScroll() {
  scrolled.value = window.scrollY > 10
}

onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onUnmounted(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <UToaster />

  <header
    class="glass-nav fixed left-0 right-0 top-0 z-50 transition-all duration-300"
    :class="scrolled ? 'glass-nav--scrolled' : ''"
  >
    <div class="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-8 lg:px-0">
      <RouterLink
        to="/"
        class="flex items-center gap-2.5"
      >
        <img src="/favicon.svg" alt="minhatabela" class="h-7 w-7" />
        <span class="text-lg font-semibold tracking-tight">minhatabela</span>
      </RouterLink>

      <nav class="hidden items-center gap-1 md:flex">
        <UButton
          to="/simular"
          variant="ghost"
          color="neutral"
          size="sm"
          class="rounded-full"
        >
          Simulador
        </UButton>
        <UButton
          to="/temporada"
          variant="ghost"
          color="neutral"
          size="sm"
          icon="i-lucide-trophy"
          class="rounded-full"
        >
          Temporada
        </UButton>
      </nav>

      <div class="flex items-center gap-2">
        <LoginButton v-if="!user" />
        <template v-else>
          <SyncBadge />
          <UserDisplay />
        </template>
      </div>
    </div>
  </header>

  <div class="flex w-full justify-center pt-16">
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

<style scoped>
.glass-nav {
  background: rgba(9, 9, 11, 0.6);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  backdrop-filter: blur(20px) saturate(180%);
  border-bottom: 1px solid transparent;
  border-image: linear-gradient(
      90deg,
      transparent,
      rgba(132, 204, 22, 0.1) 30%,
      rgba(132, 204, 22, 0.15) 50%,
      rgba(132, 204, 22, 0.1) 70%,
      transparent
    )
    1;
  box-shadow: 0 1px rgba(132, 204, 22, 0.03);
}

.glass-nav--scrolled {
  background: rgba(9, 9, 11, 0.8);
  box-shadow:
    0 1px rgba(132, 204, 22, 0.06),
    0 8px 32px -12px rgba(0, 0, 0, 0.5);
  border-image: linear-gradient(
      90deg,
      transparent,
      rgba(132, 204, 22, 0.15) 30%,
      rgba(132, 204, 22, 0.25) 50%,
      rgba(132, 204, 22, 0.15) 70%,
      transparent
    )
    1;
}
</style>
