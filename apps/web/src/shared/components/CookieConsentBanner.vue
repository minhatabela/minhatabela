<script lang="ts" setup>
import LogoCookie from '/logo-cookie.svg'

const emit = defineEmits<{ accepted: [] }>()

function dismiss() {
  localStorage.setItem('consent', 'true')
  emit('accepted')
}
</script>

<template>
  <UCard
    variant="subtle"
    class="fixed bottom-0 right-0 z-50 flex w-full items-center justify-center lg:bottom-4 lg:right-4 lg:max-w-sm"
  >
    <div class="flex w-full flex-col items-center gap-4">
      <div class="flex w-full justify-start">
        <img class="h-10 w-10" :src="LogoCookie" />
      </div>
      <div>
        <p class="text-xl font-black">O minhatabela usa cookies</p>
        <p class="text-sm text-muted">
          Usamos cookies e tecnologias semelhantes para melhorar sua experiência, analisar o tráfego
          e exibir anúncios relevantes. Ao continuar navegando, você concorda com o uso de cookies.
        </p>
      </div>
      <div class="flex w-full justify-end">
        <UButton color="neutral" @click="dismiss">Entendi</UButton>
      </div>
    </div>
  </UCard>
</template>
