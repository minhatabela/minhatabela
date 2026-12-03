<script lang="ts" setup>
import { ref, computed } from 'vue'
import { useAuth } from '@/shared/composables/useAuth'

const { user, logout } = useAuth()

const open = ref(false)

const trailingIcon = computed(() => (open.value ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'))
</script>

<template>
  <UPopover
    v-model:open="open"
    mode="click"
  >
    <div class="flex min-w-max items-center gap-3">
      <UBadge
        class="cursor-pointer rounded-full p-2"
        color="neutral"
        variant="outline"
        :trailing-icon="trailingIcon"
        size="lg"
        :label="user?.user_metadata?.name ?? ''"
      />
    </div>

    <template #content>
      <div class="flex flex-col">
        <UButton
          variant="link"
          color="neutral"
          icon="i-lucide-log-out"
          @click="logout"
        >
          sair
        </UButton>
      </div>
    </template>
  </UPopover>
</template>
