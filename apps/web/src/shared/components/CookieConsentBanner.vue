<template>
  <UCard
    variant="subtle"
    class="fixed right-0 bottom-0 w-full flex justify-center items-center lg:max-w-sm lg:right-4 lg:bottom-4"
  >
    <div class="flex items-center flex-col w-full gap-4">
      <div class="flex justify-start w-full">
        <img
          class="h-10 w-10"
          :src="LogoCookie"
        />
      </div>
      <div>
        <p class="text-xl font-black">O minhatabela usa cookies</p>
        <p>
          Este site usa cookies para garantir que você obtenha a melhor experiência. Continuar
          significa que você concorda.
        </p>
      </div>
      <div class="flex w-full justify-end">
        <UButton
          color="neutral"
          @click="acceptConsent"
          >Saquei!</UButton
        >
      </div>
    </div>
  </UCard>
</template>

<script lang="ts" setup>
import LogoCookie from '/logo-cookie.svg'

const emit = defineEmits<{ accepted: [] }>()

function acceptConsent() {
  localStorage.setItem('consent', 'true')
  emit('accepted')
}
</script>
