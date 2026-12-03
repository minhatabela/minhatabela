<script setup lang="ts">
import { useAuth } from '@/shared/composables/useAuth'

const { user, login, logout } = useAuth()
</script>

<template>
  <div class="min-h-screen bg-zinc-950 text-zinc-100">
    <header class="border-b border-zinc-800 px-6 py-4">
      <nav class="mx-auto flex max-w-5xl items-center justify-between">
        <RouterLink
          to="/"
          class="text-xl font-bold text-lime-400"
        >
          minhatabela
        </RouterLink>

        <div class="flex items-center gap-4">
          <RouterLink
            to="/simular"
            class="text-sm hover:text-lime-400"
          >
            Simular
          </RouterLink>
          <RouterLink
            to="/temporada"
            class="text-sm hover:text-lime-400"
          >
            Temporada
          </RouterLink>

          <button
            v-if="!user"
            class="rounded-lg bg-lime-500 px-3 py-1.5 text-sm font-medium text-zinc-900 hover:bg-lime-400"
            @click="login"
          >
            Entrar
          </button>
          <button
            v-else
            class="text-sm text-zinc-400 hover:text-zinc-200"
            @click="logout"
          >
            Sair
          </button>
        </div>
      </nav>
    </header>

    <main class="mx-auto max-w-5xl px-6 py-8">
      <slot />
    </main>
  </div>
</template>
