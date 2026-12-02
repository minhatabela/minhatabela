import { defineNuxtPlugin } from '#app'
import posthog, { type PostHog } from 'posthog-js'

export default defineNuxtPlugin(() => {
  const runtimeConfig = useRuntimeConfig()
  const apiKey = runtimeConfig.public.posthogPublicKey

  if (import.meta.dev || !apiKey) {
    return { provide: { posthog: (): PostHog | undefined => undefined } }
  }

  const posthogClient = posthog.init(apiKey, {
    api_host: runtimeConfig.public.posthogHost,
    defaults: '2026-08-30',
    person_profiles: 'always'
  })

  const user = useSupabaseUser()
  watch(
    () => user.value?.id,
    (userId, previousUserId) => {
      if (userId && user.value) {
        posthogClient.identify(userId, {
          email: user.value.email,
          name: user.value.user_metadata.full_name
        })
      } else if (previousUserId) {
        posthogClient.reset()
      }
    },
    { immediate: true }
  )

  return {
    provide: {
      posthog: (): PostHog | undefined => posthogClient
    }
  }
})
