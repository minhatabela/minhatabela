<script lang="ts" setup>
import LogoCookie from '/logo-cookie.svg'

const emit = defineEmits<{ dismissed: [] }>()

function dismiss() {
  localStorage.setItem('cookie-banner-seen', 'true')
  emit('dismissed')
}
</script>

<template>
  <UCard
    variant="subtle"
    class="fixed bottom-0 right-0 z-50 flex w-full items-center justify-center lg:bottom-4 lg:right-4 lg:max-w-sm"
  >
    <div class="flex w-full flex-col gap-4">
      <div class="flex items-center gap-3">
        <img
          class="h-8 w-8"
          :src="LogoCookie"
        />
        <p class="text-lg font-bold">Cookies</p>
      </div>
      <p class="text-sm leading-relaxed text-muted">
        Usamos cookies para melhorar sua experiência, analisar o tráfego e exibir anúncios. Ao
        continuar navegando, você concorda com o uso de cookies.
      </p>
      <div class="flex w-full justify-end">
        <UButton
          size="sm"
          @click="dismiss"
          >Entendi</UButton
        >
      </div>
    </div>
  </UCard>
</template>
