<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useAuth } from '@/shared/composables/useAuth'
import LoginButton from '@/shared/components/LoginButton.vue'
import SyncBadge from '@/shared/components/SyncBadge.vue'
import UserDisplay from '@/shared/components/UserDisplay.vue'
import AnnouncementBar from '@/shared/components/AnnouncementBar.vue'
import CookieConsentBanner from '@/shared/components/CookieConsentBanner.vue'
import SidebarAd from '@/shared/components/SidebarAd.vue'

const { user } = useAuth()
const scrolled = ref(false)
const showAnnouncement = ref(true)
const showCookieBanner = ref(localStorage.getItem('cookie-banner-seen') !== 'true')

function onScroll() {
  scrolled.value = window.scrollY > 10
}

function onDismiss() {
  showAnnouncement.value = false
}

onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onUnmounted(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <UToaster />

  <AnnouncementBar
    v-if="showAnnouncement"
    @dismissed="onDismiss"
  />

  <header
    class="glass-nav fixed left-0 right-0 z-50 transition-all duration-300"
    :class="[scrolled ? 'glass-nav--scrolled' : '', showAnnouncement ? 'top-[32px]' : 'top-0']"
  >
    <div class="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-8 lg:px-0">
      <RouterLink
        to="/"
        class="flex items-center gap-2.5"
      >
        <img
          src="/favicon.svg"
          alt="minhatabela"
          class="nav-logo h-7 w-7"
        />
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

  <div
    class="flex w-full justify-center transition-[padding] duration-300"
    :class="showAnnouncement ? 'pt-[112px]' : 'pt-20'"
  >
    <div class="w-full max-w-[1400px]">
      <slot />
    </div>
  </div>

  <SidebarAd
    slot="8829809605"
    side="left"
  />
  <SidebarAd
    slot="2319020381"
    side="right"
  />

  <Teleport to="body">
    <CookieConsentBanner
      v-if="showCookieBanner"
      @dismissed="showCookieBanner = false"
    />
  </Teleport>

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
  -webkit-backdrop-filter: blur(24px) saturate(180%);
  backdrop-filter: blur(24px) saturate(180%);
  border-bottom: 1px solid transparent;
  border-image: linear-gradient(
      90deg,
      transparent,
      rgba(132, 204, 22, 0.15) 25%,
      rgba(132, 204, 22, 0.25) 50%,
      rgba(132, 204, 22, 0.15) 75%,
      transparent
    )
    1;
  box-shadow: 0 1px rgba(132, 204, 22, 0.05);
}

.glass-nav--scrolled {
  border-image: linear-gradient(
      90deg,
      transparent,
      rgba(132, 204, 22, 0.2) 25%,
      rgba(132, 204, 22, 0.35) 50%,
      rgba(132, 204, 22, 0.2) 75%,
      transparent
    )
    1;
}

/* Light mode */
:root .glass-nav {
  background: rgba(255, 255, 255, 0.7);
}
:root .glass-nav--scrolled {
  background: rgba(255, 255, 255, 0.85);
  box-shadow:
    0 1px rgba(132, 204, 22, 0.08),
    0 8px 32px -12px rgba(0, 0, 0, 0.1);
}

/* Dark mode */
:root.dark .glass-nav {
  background: rgba(9, 9, 11, 0.35);
}
:root.dark .glass-nav--scrolled {
  background: rgba(9, 9, 11, 0.6);
  box-shadow:
    0 1px rgba(132, 204, 22, 0.08),
    0 8px 32px -12px rgba(0, 0, 0, 0.6);
}
@media (prefers-color-scheme: dark) {
  :root:not(.light) .glass-nav {
    background: rgba(9, 9, 11, 0.35);
  }
  :root:not(.light) .glass-nav--scrolled {
    background: rgba(9, 9, 11, 0.6);
    box-shadow:
      0 1px rgba(132, 204, 22, 0.08),
      0 8px 32px -12px rgba(0, 0, 0, 0.6);
  }
}

/* Logo: invert in dark mode */
:root.dark .nav-logo {
  filter: brightness(0) invert(1);
}
@media (prefers-color-scheme: dark) {
  :root:not(.light) .nav-logo {
    filter: brightness(0) invert(1);
  }
}
</style>
